import { Request, Response } from 'express';
import { parse } from 'csv-parse';
import fs from 'fs';
import { LeadService } from '../services/leadService';
import { CreateLeadDto } from '../models/Lead';

export const uploadLeads = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'No file uploaded' });
            return;
        }

        const filePath = req.file.path;
        const results: any[] = [];
        const userId = (req as any).user?.userId || (req as any).userId; // Handle middleware variations

        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }

        const processFile = () => {
            return new Promise<void>((resolve, reject) => {
                fs.createReadStream(filePath)
                    .pipe(parse({ columns: true, trim: true, bom: true, skip_empty_lines: true }))
                    .on('data', (data) => results.push(data))
                    .on('error', (err) => reject(err))
                    .on('end', async () => {
                        try {
                            const createdLeads = [];
                            const errors = [];

                            // Debug logging
                            if (results.length > 0) {
                                console.log('First row keys:', Object.keys(results[0]));
                                console.log('First row data:', results[0]);
                            }

                            for (const row of results) {
                                try {
                                    const practiceName = cleanString(row['Business Name']);

                                    if (!practiceName) {
                                        console.log('Skipping row - missing name. Row:', row);
                                        continue;
                                    }

                                    const leadData: CreateLeadDto = {
                                        practice_name: practiceName,
                                        contact_person: 'Unknown',
                                        email: `unknown_${Date.now()}_${Math.floor(Math.random() * 1000)}@example.com`,
                                        phone: cleanString(row['Phone']) || '0000000000',
                                        website: cleanString(row['Website']),
                                        address: cleanString(row['Address']),
                                        practice_type: 'individual',
                                        stage: 'New Lead',
                                        budget_status: 'unknown'
                                    };

                                    const created = await LeadService.createLead(leadData, userId);
                                    createdLeads.push(created);
                                } catch (err: any) {
                                    console.error('Row error:', err);
                                    errors.push({ row, error: err.message });
                                }
                            }

                            fs.unlinkSync(filePath);

                            res.json({
                                message: 'Upload processed',
                                total: results.length,
                                success: createdLeads.length,
                                failed: errors.length,
                                errors: errors.length > 0 ? errors : undefined
                            });
                            resolve();

                        } catch (error) {
                            reject(error);
                        }
                    });
            });
        }

        await processFile();

    } catch (error) {
        console.error('Upload error:', error);
        // Only verify if headers sent if we are not sure, but here we generally are safe or can check res.headersSent
        if (!res.headersSent) {
            res.status(500).json({ error: 'Upload failed' });
        }
    }
};

function cleanString(str: string | undefined): string {
    if (!str) return '';
    return str.replace(/^·\s*/, '').trim();
}
