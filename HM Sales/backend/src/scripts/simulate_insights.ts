import pool from '../config/database';

async function simulateInsightsEndpoint() {
    try {
        const surveyId = '300d0e2b-3962-44c9-a31c-bea508d6f4ae';
        console.log('🔍 Simulating insights endpoint...\n');

        // 1. Fetch survey details
        const surveyResult = await pool.query('SELECT * FROM surveys WHERE id = $1', [surveyId]);
        if (surveyResult.rows.length === 0) {
            console.log('❌ Survey not found');
            return;
        }
        const survey = surveyResult.rows[0];

        // Parse questions if needed
        if (typeof survey.questions === 'string') {
            try { survey.questions = JSON.parse(survey.questions); } catch (e) { survey.questions = []; }
        }

        console.log(`✅ Survey: "${survey.title}"`);
        console.log(`   Questions: ${survey.questions?.length || 0}`);

        // 2. Fetch responses WITH Lead details
        console.log('\n📊 Fetching responses with lead details...');
        const result = await pool.query(
            `SELECT 
                sr.id as response_id,
                sr.responses,
                l.id as lead_id,
                l.practice_name,
                l.contact_person,
                l.email,
                l.phone
             FROM survey_responses sr
             JOIN leads l ON sr.lead_id = l.id
             WHERE sr.survey_id = $1`,
            [surveyId]
        );

        console.log(`   Found ${result.rows.length} responses with leads`);

        const opportunities: any[] = [];

        // 3. Define Analysis Rules
        const rules = [
            {
                trigger: (qText: string, answer: any) => qText.includes("website") && (String(answer).toLowerCase() === 'no' || String(answer).toLowerCase() === 'false'),
                insight: "No Website",
                recommendation: "Propose Web Development Package",
                estimatedValue: 15000
            },
            {
                trigger: (qText: string, answer: any) => {
                    const text = qText.toLowerCase();
                    const ans = String(answer).toLowerCase();
                    return (text.includes("software") || text.includes("manage")) &&
                        (ans.includes('excel') || ans.includes('paper') || ans.includes('manual') || ans.includes('spreadsheet'));
                },
                insight: "Legacy Management System",
                recommendation: "Propose Modern CRM Implementation",
                estimatedValue: 25000
            }
        ];

        // 4. Run rules engine
        console.log('\n🎯 Running rules engine...');
        result.rows.forEach((row, idx) => {
            console.log(`\n   Response ${idx + 1}: ${row.practice_name}`);
            let responseMap = row.responses;
            if (typeof responseMap === 'string') {
                try { responseMap = JSON.parse(responseMap); } catch (e) {
                    console.log('   ❌ Failed to parse responses JSON');
                    return;
                }
            }

            if (Array.isArray(survey.questions)) {
                survey.questions.forEach((q: any) => {
                    const answer = responseMap[q.id];
                    if (answer) {
                        const questionText = q.question_text || q.text || '';
                        console.log(`      Checking: "${questionText.substring(0, 40)}..." -> "${String(answer).substring(0, 20)}"`);

                        rules.forEach(rule => {
                            try {
                                if (rule.trigger(questionText.toLowerCase(), answer)) {
                                    console.log(`      ✅ MATCHED: ${rule.insight}`);
                                    opportunities.push({
                                        lead: {
                                            id: row.lead_id,
                                            practice_name: row.practice_name,
                                            contact_person: row.contact_person
                                        },
                                        trigger_question: questionText,
                                        trigger_answer: answer,
                                        insight: rule.insight,
                                        recommendation: rule.recommendation,
                                        value: rule.estimatedValue
                                    });
                                }
                            } catch (error) {
                                console.log(`      ❌ Rule trigger error:`, error);
                            }
                        });
                    }
                });
            } else {
                console.log('   ❌ survey.questions is not an array');
            }
        });

        console.log(`\n✅ Total opportunities generated: ${opportunities.length}`);
        console.log('\nOpportunities:');
        opportunities.forEach((opp, idx) => {
            console.log(`${idx + 1}. ${opp.lead.practice_name} - ${opp.insight} ($${opp.value})`);
        });

    } catch (error) {
        console.error('\n❌ ERROR:', error);
        console.error('Stack:', (error as any).stack);
    } finally {
        await pool.end();
    }
}

simulateInsightsEndpoint();
