import pool from '../config/database';

async function debug() {
    try {
        console.log('🔍 Debugging Survey Execution...');

        // 1. Check a valid user
        const userRes = await pool.query('SELECT id, email FROM users LIMIT 1');
        if (userRes.rows.length === 0) {
            console.error('❌ No users found!');
            return;
        }
        const userId = userRes.rows[0].id;
        console.log('✅ Found User:', userRes.rows[0]);

        // 2. Check a valid survey
        const surveyRes = await pool.query('SELECT id, title FROM surveys LIMIT 1');
        if (surveyRes.rows.length === 0) {
            console.error('❌ No surveys found!');
            return;
        }
        const surveyId = surveyRes.rows[0].id;
        console.log('✅ Found Survey:', surveyRes.rows[0]);

        // 3. Check a valid lead
        const leadRes = await pool.query('SELECT id, practice_name FROM leads LIMIT 1');
        const leadId = leadRes.rows.length > 0 ? leadRes.rows[0].id : null;
        console.log('✅ Found Lead:', leadRes.rows[0] || 'None');

        // 4. Try Insert
        console.log('Attempting insert...');
        const responses = { q1: 'Test Answer' };

        try {
            const query = `INSERT INTO survey_responses (survey_id, lead_id, user_id, responses)
                          VALUES ($1, $2, $3, $4)
                          RETURNING *`;
            const params = [surveyId, leadId, userId, JSON.stringify(responses)];
            console.log('Query:', query);
            console.log('Params:', params);

            const insertRes = await pool.query(query, params);
            console.log('✅ Insert Successful! ID:', insertRes.rows[0].id);
        } catch (insertError: any) {
            console.error('❌ Insert Failed:', insertError.message);
            console.error('Detail:', insertError.detail);
            console.error('Code:', insertError.code);
        }

    } catch (error) {
        console.error('❌ Script Error:', error);
    } finally {
        await pool.end();
    }
}

debug();
