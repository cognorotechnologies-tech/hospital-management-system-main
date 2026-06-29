import pool from '../config/database';

async function testRules() {
    try {
        const surveyId = '300d0e2b-3962-44c9-a31c-bea508d6f4ae';

        // 1. Get survey questions
        const surveyRes = await pool.query('SELECT questions FROM surveys WHERE id = $1', [surveyId]);
        let questions = surveyRes.rows[0].questions;
        if (typeof questions === 'string') questions = JSON.parse(questions);

        console.log('📋 QUESTIONS:\n');
        questions.forEach((q: any) => {
            console.log(`${q.id}: "${q.text}"`);
        });

        // 2. Get responses
        const respRes = await pool.query(`
            SELECT sr.responses, l.practice_name
            FROM survey_responses sr
            JOIN leads l ON sr.lead_id = l.id
            WHERE sr.survey_id = $1
        `, [surveyId]);

        console.log(`\n\n📊 RESPONSES (${respRes.rows.length} total):\n`);

        respRes.rows.forEach((row, idx) => {
            let responses = row.responses;
            if (typeof responses === 'string') responses = JSON.parse(responses);

            console.log(`Response ${idx + 1} from ${row.practice_name}:`);
            Object.keys(responses).forEach(qId => {
                const q = questions.find((qu: any) => qu.id === qId);
                console.log(`  ${qId}: "${responses[qId]}" (Q: ${q?.text || 'UNKNOWN'})`);
            });
            console.log('');
        });

        // 3. Test trigger rules
        console.log('\n🎯 TESTING RULES:\n');

        const testQuestion1 = questions.find((q: any) => q.text.toLowerCase().includes('website'));
        const testQuestion2 = questions.find((q: any) => q.text.toLowerCase().includes('software'));

        console.log('Website question found:', testQuestion1 ? `"${testQuestion1.text}"` : 'NO');
        console.log('Software question found:', testQuestion2 ? `"${testQuestion2.text}"` : 'NO');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

testRules();
