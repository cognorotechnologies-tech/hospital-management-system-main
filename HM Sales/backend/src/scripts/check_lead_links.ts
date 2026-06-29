import pool from '../config/database';

async function checkLeadLinks() {
    try {
        console.log('Checking survey responses and their lead associations...\n');

        const result = await pool.query(`
            SELECT 
                sr.id,
                sr.survey_id,
                sr.lead_id,
                l.practice_name,
                s.title as survey_title
            FROM survey_responses sr
            LEFT JOIN leads l ON sr.lead_id = l.id
            LEFT JOIN surveys s ON sr.survey_id = s.id
            ORDER BY sr.created_at DESC
            LIMIT 10
        `);

        console.log(`Found ${result.rows.length} total responses:\n`);

        result.rows.forEach((row, idx) => {
            console.log(`${idx + 1}. Survey: "${row.survey_title}"`);
            console.log(`   Lead ID: ${row.lead_id || 'NULL'}`);
            console.log(`   Practice: ${row.practice_name || 'NOT LINKED'}`);
            console.log('');
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

checkLeadLinks();
