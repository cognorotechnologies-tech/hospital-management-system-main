import { GoogleGenerativeAI } from '@google/generative-ai';
import pool from '../config/database';
import dotenv from 'dotenv';
import https from 'https';

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY || '';
const SCRAPER_API_KEY = process.env.SCRAPER_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);

interface LeadSearchQuery {
    profession: string;
    city: string;
    state: string;
    division?: string;
    country?: string;
}

export class LeadFinderService {
    // Use Gemini 1.5 Flash for speed and Search Grounding support
    private static model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        // @ts-ignore
        tools: [{ googleSearch: {} }]
    });

    static async findLeads(query: LeadSearchQuery, searchMode: 'hybrid' | 'ai' = 'hybrid') {
        console.log('Using Gemini API Key:', API_KEY ? API_KEY.substring(0, 10) + '...' : 'NONE');
        // Treat 'hybrid' as 'Verified Search' using Gemini Grounding
        console.log(`Starting Lead Search... Mode: ${searchMode} (Using Google Grounding if hybrid)`);

        try {
            const { profession, city, state, division, country = 'India' } = query;
            const locationString = division ? `${division}, ${city}, ${state}` : `${city}, ${state}`;

            let prompt = '';

            if (searchMode === 'hybrid') {
                // Grounded Prompt
                prompt = `
                    Find 10 DISTINCT and REAL ${profession} (or clinics/hospitals offering this service) in ${locationString}, ${country}.
                    
                    You MUST use your Google Search tool to find real, current, and verified contact details.
                    Do not invent data. If you cannot find a phone number, mark it as null.
                    Ignore directory sites like Justdial, Practo, etc. Focus on finding actual practice websites or verified listings.

                    For each entry, provide:
                    - Name (Practice or Doctor Name)
                    - Phone Number (Real public contact if known)
                    - Email (Real public email if known)
                    - Address (Street address, Area)
                    - Specialty
                    
                    Strictly format the output as a valid JSON array of objects. Do not wrap in markdown code blocks.
                    JSON Structure:
                    [
                      {
                        "name": "Dr. Smith Clinic",
                        "phone": "+91...",
                        "email": "contact@...",
                        "address": "...",
                        "specialty": "...",
                        "social_media": {"website": "...", "linkedin": "..."},
                        "confidence": "High"
                      }
                    ]
                `;
            } else {
                // Pure AI Knowledge Prompt (Fallback)
                prompt = `
                    Act as a detailed Lead Generation Specialist for the Healthcare industry in ${country}.
                    Find 10 DISTINCT and REAL ${profession} (or clinics/hospitals offering this service) in ${locationString}.
                    
                    For each entry, provide:
                    - Name (Practice or Doctor Name)
                    - Phone Number (Real public contact if known, or make a reasonable placeholder format if unavailable but mark as verified=false)
                    - Email (Real public email if known)
                    - Address (Street address, Area)
                    
                    Strictly format the output as a valid JSON array of objects. Do not wrap in markdown code blocks.
                    JSON Structure:
                     [
                      {
                        "name": "Dr. Smith Clinic",
                        "phone": "+91...",
                        "email": "contact@...",
                        "address": "...",
                        "specialty": "...",
                        "social_media": {"website": "...", "linkedin": "..."},
                        "confidence": "Medium"
                      }
                    ]
                `;
            }

            const result = await this.model.generateContent(prompt);
            const output = result.response.text();

            // Clean up markdown if present
            const jsonStr = output.replace(/```json/g, '').replace(/```/g, '').trim();

            let leads = [];
            try {
                leads = JSON.parse(jsonStr);
            } catch (e) {
                console.error('JSON Parse Error. Output was:', output);
                throw new Error('AI returned invalid JSON');
            }

            // Save to DB (checking duplicates)
            const savedLeads = [];
            for (const lead of leads) {
                // Check duplicate by phone or name+city
                let existing;
                if (lead.phone) {
                    existing = await pool.query(
                        `SELECT id FROM potential_leads WHERE phone = $1`,
                        [lead.phone]
                    );
                } else {
                    existing = await pool.query(
                        `SELECT id FROM potential_leads WHERE name = $1 AND city = $2`,
                        [lead.name, city]
                    );
                }

                if (existing.rows.length === 0) {
                    const insertRes = await pool.query(
                        `INSERT INTO potential_leads 
             (name, phone, email, address, city, state, specialty, social_media, source)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             RETURNING *`,
                        [
                            lead.name,
                            lead.phone || null,
                            lead.email || null,
                            lead.address,
                            city,
                            state,
                            lead.specialty || profession,
                            JSON.stringify(lead.social_media || {}),
                            searchMode === 'hybrid' ? 'Web Search (Grounded)' : 'Gemini AI'
                        ]
                    );
                    savedLeads.push(insertRes.rows[0]);
                }
            }

            return {
                found: leads.length,
                saved: savedLeads.length,
                data: savedLeads,
                source: searchMode === 'hybrid' ? 'Web Search (Grounded)' : 'Gemini AI'
            };

        } catch (error: any) {
            console.error('LeadFinder Error:', error);

            if (error.status === 429 || error.message?.includes('429') || error.message?.includes('Quota')) {
                throw new Error('AI Usage Limit Exceeded. Please try again in a minute.');
            }
            if (error.status === 404) {
                throw new Error('AI Model Not Found. The API key may not have access to "gemini-1.5-flash" or the model name is deprecated.');
            }
            throw new Error('Failed to fetch leads from Gemini AI: ' + error.message);
        }
    }

    static async getStoredLeads(filters: any) {
        let query = 'SELECT * FROM potential_leads WHERE is_converted = FALSE';
        const params = [];

        if (filters.city) {
            params.push(filters.city);
            query += ` AND city = $${params.length}`;
        }

        query += ' ORDER BY created_at DESC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async convertToLead(potentialLeadId: string) {
        // Get potential lead
        const potResult = await pool.query('SELECT * FROM potential_leads WHERE id = $1', [potentialLeadId]);
        if (potResult.rows.length === 0) throw new Error('Potential lead not found');

        const p = potResult.rows[0];

        // Insert into real leads
        const leadResult = await pool.query(
            `INSERT INTO leads (practice_name, contact_person, email, phone, address, city, state, specialty, source)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'AI Discovery')
           RETURNING *`,
            [p.name, p.name, p.email, p.phone, p.address, p.city, p.state, p.specialty]
        );

        // Mark as converted
        await pool.query('UPDATE potential_leads SET is_converted = TRUE WHERE id = $1', [potentialLeadId]);

        return leadResult.rows[0];
    }
}
