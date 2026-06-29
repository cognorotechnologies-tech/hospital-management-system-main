import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

// WARNING: In a real production app, ensure this key is securely stored
const API_KEY = process.env.GEMINI_API_KEY || '';

// Fallback mock if no key is provided (for dev/demo purposes)
const DEMO_MODE = !API_KEY || API_KEY === 'your_api_key_here';

const genAI = new GoogleGenerativeAI(API_KEY);

interface DashboardData {
    totalLeads: number;
    leadsByStage: any[];
    recentActivities: any[];
}

export class GeminiService {
    private static model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    static async generateDashboardInsights(data: DashboardData): Promise<string> {
        if (DEMO_MODE) {
            return this.getMockInsights(data);
        }

        try {
            const prompt = `
        You are an expert Sales Manager AI. Analyze the following CRM data and provide 3 short, actionable insights or "next best actions" for the sales team.
        
        Data:
        - Total Leads: ${data.totalLeads}
        - Leads by Stage: ${JSON.stringify(data.leadsByStage)}
        - Recent Activities (last 5): ${JSON.stringify(data.recentActivities)}

        Format the output as a bulleted list of 3 distinct, high-impact suggestions. Keep each suggestion under 20 words. Focus on closing deals and follow-ups.
      `;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('Gemini API Error:', error);
            return this.getMockInsights(data);
        }
    }

    private static getMockInsights(data: DashboardData): string {
        // Fallback response if API fails or no key
        return `
    *   **Focus on 'Proposal Sent':** You have ${data.leadsByStage.find(s => s.stage === 'proposal_sent')?.count || 2} leads in proposal stage. Follow up today to close.
    *   **Re-engage Cold Leads:** 5 leads haven't been contacted in 2 weeks. Send the "New Features" email template.
    *   **High Activity:** Great job on calls! Try converting those discussions into demos this week.
    `;
    }
}
