import pool from '../config/database';

async function debugInsights() {
    try {
        const surveyId = '300d0e2b-3962-44c9-a31c-bea508d6f4ae';
        console.log('🔍 Debugging Insights for Survey:', surveyId);

        // Fetch survey
        const surveyRes = await pool.query('SELECT * FROM surveys WHERE id = $1', [surveyId]);
        const survey = surveyRes.rows[0];

        if (typeof survey.questions === 'string') {
            survey.questions = JSON.parse(survey.questions);
        }

        console.log('\n📋 Survey Questions:');
        survey.questions.forEach((q: any, idx: number) => {
            console.log(`  ${idx + 1}. [${q.id}] ${q.text}`);
        });

        // Fetch responses with leads
        const result = await pool.query(
            `SELECT 
                sr.id as response_id,
                sr.responses,
                l.id as lead_id,
                l.practice_name,
                l.contact_person
             FROM survey_responses sr
             JOIN leads l ON sr.lead_id = l.id
             WHERE sr.survey_id = $1`,
            [surveyId]
        );

        console.log(`\n📊 Found ${result.rows.length} responses with leads`);

        // Test rules
        const rules = [
            {
                name: "No Website",
                trigger: (qText: string, answer: any) => {
                    const match = qText.toLowerCase().includes("website") &&
                        (String(answer).toLowerCase() === 'no' || String(answer).toLowerCase() === 'false');
                    return match;
                }
            },
            {
                name: "Legacy Software",
                trigger: (qText: string, answer: any) => {
                    const match = qText.toLowerCase().includes("software") &&
                        (String(answer).toLowerCase().includes('excel') ||
                            String(answer).toLowerCase().includes('paper') ||
                            String(answer).toLowerCase().includes('manual'));
                    return match;
                }
            }
        ];

        let matchCount = 0;
        result.rows.forEach((row, idx) => {
            console.log(`\n👤 Response ${idx + 1}: ${row.practice_name}`);
            let responseMap = row.responses;
            if (typeof responseMap === 'string') {
                responseMap = JSON.parse(responseMap);
            }

            survey.questions.forEach((q: any) => {
                const answer = responseMap[q.id];
                if (answer) {
                    rules.forEach(rule => {
                        if (rule.trigger(q.text, answer)) {
                            console.log(`  ✅ MATCH - ${rule.name}`);
                            console.log(`     Question: "${q.text}"`);
                            console.log(`     Answer: "${answer}"`);
                            matchCount++;
                        }
                    });
                }
            });
        });

        console.log(`\n🎯 Total Opportunities Found: ${matchCount}`);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

debugInsights();
