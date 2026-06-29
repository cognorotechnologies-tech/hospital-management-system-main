import { LeadFinderService } from '../services/LeadFinderService';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function testSearch() {
    console.log('Testing LeadFinderService...');
    console.log('API KEY Length:', process.env.GEMINI_API_KEY?.length);

    try {
        const query = {
            profession: 'Dentist',
            city: 'Mumbai',
            state: 'Maharashtra',
            division: 'Andheri',
            country: 'India'
        };

        console.log('Sending query:', query);
        const result = await LeadFinderService.findLeads(query);
        console.log('✅ Success! Found:', result.found);
        console.log('Data sample:', result.data[0]);
    } catch (error: any) {
        console.error('❌ ERROR CAUGHT:');
        console.error('Message:', error.message);
        if (error.status) console.error('Status:', error.status);
        if (error.statusText) console.error('StatusText:', error.statusText);
        if (error.response) {
            console.error('Response Data:', JSON.stringify(error.response.data || error.response, null, 2));
        }
    }
}

testSearch();
