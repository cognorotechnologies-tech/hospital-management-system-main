import pool from '../config/database';

async function debugMismatch() {
    try {
        const targetId = '300d0e2b-3962-44c9-a31c-bea508d6f4ae';

        console.log('--- Target Survey ---');
        const surveyRes = await pool.query('SELECT questions FROM surveys WHERE id = $1', [targetId]);
        if (surveyRes.rows.length > 0) {
            const questions = surveyRes.rows[0].questions;
            console.log('Survey Question IDs:', questions.map((q: any) => q.id));
        } else {
            console.log('Survey not found');
        }

        console.log('\n--- Responses for Target Survey ---');
        const responseRes = await pool.query('SELECT responses FROM survey_responses WHERE survey_id = $1', [targetId]);
        responseRes.rows.forEach((r, idx) => {
            console.log(`Response ${idx + 1} Keys:`, Object.keys(r.responses));
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

debugMismatch();
