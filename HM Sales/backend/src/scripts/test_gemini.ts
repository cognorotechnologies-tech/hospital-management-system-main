import { GeminiService } from '../services/GeminiService';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function testGeminiCLI() {
    console.log('🤖 Gemini AI CLI Tester');
    console.log('-----------------------------------');

    // Check for API Key
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
        console.error('❌ Error: GEMINI_API_KEY is missing in .env file');
        console.error('Checked path:', path.resolve(__dirname, '../../.env'));
        process.exit(1);
    }
    console.log(`🔑 API Key found: ${key.substring(0, 8)}...`);

    // Mock Data
    const mockData = {
        totalLeads: 45,
        leadsByStage: [
            { stage: 'new', count: '12' },
            { stage: 'contacted', count: '15' },
            { stage: 'proposal_sent', count: '8' },
            { stage: 'closed_won', count: '5' },
            { stage: 'closed_lost', count: '5' }
        ],
        recentActivities: [
            { type: 'call', description: 'Called Dr. Smith', created_at: new Date().toISOString() },
            { type: 'email', description: 'Sent proposal to City Clinic', created_at: new Date().toISOString() },
            { type: 'meeting', description: 'Demo with Wellness Center', created_at: new Date().toISOString() }
        ]
    };

    console.log('\n📊 Sending Mock Dashboard Data to Gemini...');

    try {
        console.log('\n⏳ Generating Insights...');
        const startTime = Date.now();
        const insights = await GeminiService.generateDashboardInsights(mockData);
        const duration = Date.now() - startTime;

        console.log(`\n✅ Insights Generated in ${duration}ms:`);
        console.log('-----------------------------------');
        console.log(insights);
        console.log('-----------------------------------');
    } catch (error) {
        console.error('\n❌ Error generating insights:', error);
    }
}

testGeminiCLI();
