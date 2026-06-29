import pool from '../config/database';

async function finalTest() {
    try {
        const surveyId = '300d0e2b-3962-44c9-a31c-bea508d6f4ae';

        const surveyRes = await pool.query('SELECT questions FROM surveys WHERE id = $1', [surveyId]);
        let questions = surveyRes.rows[0].questions;
        if (typeof questions === 'string') questions = JSON.parse(questions);

        console.log('✅ Questions are now accessible:\n');
        questions.forEach((q: any) => {
            const text = q.question_text || q.text || 'UNDEFINED';
            console.log(`  ${q.id}: "${text}"`);
        });

        const respRes = await pool.query(`
            SELECT sr.responses, l.practice_name
            FROM survey_responses sr
            JOIN leads l ON sr.lead_id = l.id
            WHERE sr.survey_id = $1
        `, [surveyId]);

        console.log(`\n🎯 Testing rule triggers with ${respRes.rows.length} responses:\n`);

        let opportunityCount = 0;
        respRes.rows.forEach((row) => {
            let responses = row.responses;
            if (typeof responses === 'string') responses = JSON.parse(responses);

            questions.forEach((q: any) => {
                const questionText = (q.question_text || q.text || '').toLowerCase();
                const answer = responses[q.id];

                if (answer) {
                    // Test website rule
                    if (questionText.includes('website') && (String(answer).toLowerCase() === 'no' || String(answer).toLowerCase() === 'false')) {
                        console.log(`  ✅ MATCH: ${row.practice_name} - No Website`);
                        opportunityCount++;
                    }

                    // Test software rule
                    if (questionText.includes('software') && (String(answer).toLowerCase().includes('excel') || String(answer).toLowerCase().includes('paper'))) {
                        console.log(`  ✅ MATCH: ${row.practice_name} - Legacy Software (${answer})`);
                        opportunityCount++;
                    }

                    // Test management rule
                    if (questionText.includes('manage') && String(answer).toLowerCase().includes('paper')) {
                        console.log(`  ✅ MATCH: ${row.practice_name} - Manual Management (${answer})`);
                        opportunityCount++;
                    }
                }
            });
        });

        console.log(`\n🎉 Total opportunities found: ${opportunityCount}`);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

finalTest();
