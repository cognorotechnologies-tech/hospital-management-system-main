
import { LeadFinderService } from '../services/LeadFinderService';

async function testLeadFinder() {
    try {
        console.log('--- TEST 1: Hybrid Mode (Gemini Google Grounding) ---');
        const query1 = {
            profession: 'Cardiologist',
            city: 'Pune',
            state: 'Maharashtra',
            country: 'India'
        };
        console.log('Searching for:', query1);
        const result1 = await LeadFinderService.findLeads(query1, 'hybrid');
        console.log(`Found: ${result1.found}, Source: ${result1.source}`);

        console.log('\n--- TEST 2: AI Only Mode (Gemini Hallucination/Knowledge) ---');
        const query2 = {
            profession: 'Dermatologist',
            city: 'Mumbai',
            state: 'Maharashtra',
            country: 'India'
        };
        console.log('Searching for:', query2);
        const result2 = await LeadFinderService.findLeads(query2, 'ai');
        console.log(`Found: ${result2.found}, Source: ${result2.source}`);

    } catch (error) {
        console.error('Test Failed:', error);
    }
}

testLeadFinder().then(() => {
    console.log('Test complete. Exiting in 5s...');
    setTimeout(() => process.exit(0), 5000);
});
