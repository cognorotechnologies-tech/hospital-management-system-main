import pool from '../config/database';

async function debugControllerLogic() {
    try {
        const surveyId = '300d0e2b-3962-44c9-a31c-bea508d6f4ae';
        console.log(`[Debug] Testing logic for Survey ID: ${surveyId}`);

        // 1. Fetch Survey
        const surveyResult = await pool.query('SELECT * FROM surveys WHERE id = $1', [surveyId]);
        if (surveyResult.rows.length === 0) {
            console.log('Survey not found');
            return;
        }
        const survey = surveyResult.rows[0];
        console.log(`[Debug] Survey found. Questions: ${survey.questions ? survey.questions.length : 'N/A'}`);

        // 2. Fetch Responses
        const responsesResult = await pool.query(
            `SELECT responses FROM survey_responses WHERE survey_id = $1`,
            [surveyId]
        );
        console.log(`[Debug] Responses found: ${responsesResult.rows.length}`);

        // 3. Initialize Stats
        const stats: Record<string, any> = {};
        if (survey.questions && Array.isArray(survey.questions)) {
            survey.questions.forEach((q: any) => {
                console.log(`[Debug] Init stat for Q: ${q.id}`);
                stats[q.id] = {
                    id: q.id,
                    text: q.text,
                    type: q.type,
                    options: q.options || [],
                    answerCounts: {}
                };
            });
        } else {
            console.log('[Debug] survey.questions is not an array');
        }

        // 4. Process Responses
        responsesResult.rows.forEach((row, idx) => {
            const responseMap = row.responses;
            console.log(`[Debug] Processing Response ${idx + 1}:`, Object.keys(responseMap));

            Object.keys(responseMap).forEach(qId => {
                const answer = responseMap[qId];
                if (stats[qId]) {
                    console.log(`   -> Match! Q: ${qId}, Answer: ${answer}`);
                    const answerKey = String(answer);
                    stats[qId].answerCounts[answerKey] = (stats[qId].answerCounts[answerKey] || 0) + 1;
                } else {
                    console.log(`   -> No match for Q: ${qId} (Stats keys: ${Object.keys(stats).join(', ')})`);
                }
            });
        });

        console.log('[Debug] Final Stats Keys:', Object.keys(stats));
        // console.log(JSON.stringify(Object.values(stats), null, 2));

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await pool.end();
    }
}

debugControllerLogic();
