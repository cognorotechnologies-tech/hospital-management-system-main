import pool from '../config/database';

async function debugSurveyResponse() {
    try {
        console.log('Fetching latest survey response...');
        const result = await pool.query('SELECT * FROM survey_responses ORDER BY created_at DESC LIMIT 1');

        if (result.rows.length === 0) {
            console.log('No survey responses found.');
        } else {
            console.log('Latest Response:');
            console.log(JSON.stringify(result.rows[0], null, 2));

            // Also fetch the survey to see question IDs
            const surveyId = result.rows[0].survey_id;
            const surveyResult = await pool.query('SELECT * FROM surveys WHERE id = $1', [surveyId]);
            console.log('\nCorresponding Survey Questions:');
            console.log(JSON.stringify(surveyResult.rows[0].questions, null, 2));
        }
    } catch (error) {
        console.error('Error:', error);
    } finally {
        // Close pool to allow script to exit (if pool supports it, otherwise process.exit)
        process.exit();
    }
}

debugSurveyResponse();
