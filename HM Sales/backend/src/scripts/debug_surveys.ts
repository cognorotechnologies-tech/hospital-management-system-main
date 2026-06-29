import pool from '../config/database';
import fs from 'fs';

async function debugSurveys() {
    try {
        console.log('--- Surveys ---');
        const surveys = await pool.query('SELECT id, title, questions FROM surveys');
        surveys.rows.forEach(s => {
            console.log(`Survey: ${s.title} (${s.id})`);
            console.log('Questions:', JSON.stringify(s.questions, null, 2));
        });

        console.log('\n--- Survey Responses ---');
        const responses = await pool.query('SELECT id, survey_id, responses FROM survey_responses');
        console.log(JSON.stringify(responses.rows, null, 2));

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

debugSurveys();
