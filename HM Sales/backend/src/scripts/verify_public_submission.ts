import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'hm_sales',
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432'),
});

const API_URL = 'http://localhost:5000/api';

async function verifyPublicSubmission() {
    try {
        console.log('🔍 Starting Public Survey Submission Verification...');

        // 1. Get a valid survey and lead
        console.log('1️⃣ Fetching valid survey and lead from DB...');
        const surveyRes = await pool.query('SELECT id FROM surveys LIMIT 1');
        const leadRes = await pool.query('SELECT id FROM leads LIMIT 1');

        if (surveyRes.rows.length === 0) {
            throw new Error('No surveys found in DB. Please create one properly first.');
        }
        if (leadRes.rows.length === 0) {
            throw new Error('No leads found in DB.');
        }

        const surveyId = surveyRes.rows[0].id;
        const leadId = leadRes.rows[0].id; // Optional but good to test

        console.log(`   ✅ Found Survey ID: ${surveyId}`);
        console.log(`   ✅ Found Lead ID: ${leadId}`);

        // 2. Submit response publicly (NO AUTH TOKEN)
        console.log('\n2️⃣ Submitting response via API (Public Access)...');
        const payload = {
            survey_id: surveyId,
            lead_id: leadId,
            answers: {
                "q1": "Test Answer Public",
                "q2": "Yes"
            }
        };

        const response = await fetch(`${API_URL}/survey-responses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        if (response.status === 201) {
            const data = await response.json() as { id: string };
            console.log('   ✅ API returned 201 Created');
            console.log('   Response ID:', data.id);

            // 3. Verify in Database
            console.log('\n3️⃣ Verifying record in Database...');
            const dbCheck = await pool.query(
                'SELECT * FROM survey_responses WHERE id = $1',
                [data.id]
            );

            if (dbCheck.rows.length === 1) {
                console.log('   ✅ Record found in database!');
                console.log('   Answers:', JSON.stringify(dbCheck.rows[0].responses));
                console.log('\n🎉 VERIFICATION SUCCESSFUL! Public submission is working.');
            } else {
                throw new Error('Record NOT found in database via query.');
            }

        } else {
            const errorText = await response.text();
            throw new Error(`API returned unexpected status: ${response.status} - ${errorText}`);
        }

    } catch (error: any) {
        console.error('\n❌ VERIFICATION FAILED');
        console.error('Error:', error.message);
    } finally {
        await pool.end();
    }
}

verifyPublicSubmission();
