import { Request, Response } from 'express';
import pool from '../config/database';

export const surveyAnalyticsController = {
    // Get aggregated statistics for a survey
    getStats: async (req: Request, res: Response) => {
        try {
            const { surveyId } = req.params;
            console.log(`[Analytics] Request stats for Survey ID: ${surveyId}`);

            // Fetch survey to get question text
            const surveyResult = await pool.query('SELECT * FROM surveys WHERE id = $1', [surveyId]);
            if (surveyResult.rows.length === 0) {
                console.log('[Analytics] Survey not found');
                res.status(404).json({ message: 'Survey not found' });
                return;
            }
            const survey = surveyResult.rows[0];

            // Ensure questions is an array (handle potential string stringified JSON)
            if (typeof survey.questions === 'string') {
                try {
                    survey.questions = JSON.parse(survey.questions);
                } catch (e) {
                    console.error('[Analytics] Failed to parse survey questions JSON', e);
                    survey.questions = [];
                }
            }

            console.log(`[Analytics] Found survey: ${survey.title}. Question count: ${Array.isArray(survey.questions) ? survey.questions.length : 'Not array'}`);

            // Fetch all responses for this survey
            const responsesResult = await pool.query(
                `SELECT responses FROM survey_responses WHERE survey_id = $1`,
                [surveyId]
            );

            // Aggregate counts
            // Structure: { [questionId]: { questionText: string, answers: { [answer: string]: count } } }
            const stats: Record<string, any> = {};

            // Initialize stats structure from survey questions
            if (Array.isArray(survey.questions)) {
                survey.questions.forEach((q: any) => {
                    stats[q.id] = {
                        id: q.id,
                        text: q.question_text || q.text,
                        type: q.question_type || q.type,
                        options: q.options || [],
                        answerCounts: {}
                    };
                });
            }

            // Process responses
            responsesResult.rows.forEach(row => {
                let responseMap = row.responses; // JSON object
                if (typeof responseMap === 'string') {
                    try {
                        responseMap = JSON.parse(responseMap);
                    } catch (e) {
                        console.error('[Analytics] Failed to parse response JSON', e);
                        return;
                    }
                }

                Object.keys(responseMap).forEach(qId => {
                    const answer = responseMap[qId];
                    if (stats[qId]) { // Only if question still exists
                        const answerKey = String(answer); // Handle booleans/numbers as strings
                        stats[qId].answerCounts[answerKey] = (stats[qId].answerCounts[answerKey] || 0) + 1;
                    }
                });
            });

            console.log(`[Analytics] Sending stats for ${Object.keys(stats).length} questions.`);
            res.json(Object.values(stats));
        } catch (error) {
            console.error('Error getting survey stats:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    // Get actionable insights (Leads with specific "opportunity" triggers)
    getInsights: async (req: Request, res: Response) => {
        console.log('\n=== GET INSIGHTS CALLED ===');
        try {
            const { surveyId } = req.params;
            console.log('1. Survey ID:', surveyId);

            // 1. Fetch survey details
            console.log('2. Fetching survey...');
            const surveyResult = await pool.query('SELECT * FROM surveys WHERE id = $1', [surveyId]);
            if (surveyResult.rows.length === 0) {
                console.log('   Survey not found!');
                res.status(404).json({ message: 'Survey not found' });
                return;
            }
            const survey = surveyResult.rows[0];
            console.log('   Survey found:', survey.title);

            console.log('3. Parsing questions...');
            if (typeof survey.questions === 'string') {
                try { survey.questions = JSON.parse(survey.questions); } catch (e) {
                    console.log('   Parse error:', e);
                    survey.questions = [];
                }
            }
            console.log('   Questions count:', survey.questions?.length || 0);

            // 2. Fetch responses WITH Lead details
            console.log('4. Fetching responses with leads...');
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
            console.log('   Responses found:', result.rows.length);

            const opportunities: any[] = [];

            // 3. Define Analysis Rules
            console.log('5. Setting up rules...');
            const rules = [
                {
                    trigger: (qText: string, answer: any) => {
                        try {
                            return qText.includes("website") && (String(answer).toLowerCase() === 'no' || String(answer).toLowerCase() === 'false');
                        } catch (e) { return false; }
                    },
                    insight: "No Website",
                    recommendation: "Propose Web Development Package",
                    estimatedValue: 15000
                },
                {
                    trigger: (qText: string, answer: any) => {
                        try {
                            const text = qText.toLowerCase();
                            const ans = String(answer).toLowerCase();
                            return (text.includes("software") || text.includes("manage")) &&
                                (ans.includes('excel') || ans.includes('paper') || ans.includes('manual') || ans.includes('spreadsheet'));
                        } catch (e) { return false; }
                    },
                    insight: "Legacy Management System",
                    recommendation: "Propose Modern CRM Implementation",
                    estimatedValue: 25000
                },
                {
                    trigger: (qText: string, answer: any) => {
                        try {
                            return qText.toLowerCase().includes("marketing") && String(answer).toLowerCase().includes('referral');
                        } catch (e) { return false; }
                    },
                    insight: "No Active Marketing",
                    recommendation: "Propose Digital Marketing Campaign",
                    estimatedValue: 5000
                }
            ];

            // 4. Run rules engine
            console.log('6. Running rules engine...');
            result.rows.forEach((row, idx) => {
                try {
                    console.log(`   Processing response ${idx + 1}...`);
                    let responseMap = row.responses;
                    if (typeof responseMap === 'string') {
                        try { responseMap = JSON.parse(responseMap); } catch (e) {
                            console.log(`   Failed to parse response ${idx + 1}`);
                            return;
                        }
                    }

                    if (Array.isArray(survey.questions)) {
                        survey.questions.forEach((q: any) => {
                            try {
                                const answer = responseMap[q.id];
                                if (answer) {
                                    const questionText = q.question_text || q.text || '';
                                    rules.forEach(rule => {
                                        try {
                                            if (rule.trigger(questionText.toLowerCase(), answer)) {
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
                                        } catch (ruleErr) {
                                            console.log('   Rule error:', ruleErr);
                                        }
                                    });
                                }
                            } catch (qErr) {
                                console.log('   Question processing error:', qErr);
                            }
                        });
                    }
                } catch (rowErr) {
                    console.log(`   Row ${idx + 1} error:`, rowErr);
                }
            });

            console.log('7. Opportunities found:', opportunities.length);
            console.log('8. Sending response...');
            res.json(opportunities);
            console.log('=== REQUEST COMPLETE ===\n');
        } catch (error) {
            console.error('\n!!! FATAL ERROR in getInsights !!!');
            console.error('Error:', error);
            console.error('Stack:', (error as any).stack);
            console.error('===\n');
            res.status(500).json({ message: 'Internal server error', error: String(error) });
        }
    }
};
