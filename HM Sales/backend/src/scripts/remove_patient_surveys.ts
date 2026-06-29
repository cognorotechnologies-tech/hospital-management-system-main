import pool from '../config/database';

async function removePatientSurveys() {
    try {
        console.log('🗑️  Removing patient-focused surveys...\n');

        // List of patient-focused survey titles to remove
        const patientSurveyTitles = [
            'Patient Satisfaction Survey',
            'Patient Feedback',
            'Patient Experience',
            'Post-Visit Survey',
            'Patient Care Survey'
        ];

        // Get all current surveys
        const allSurveys = await pool.query('SELECT id, title FROM surveys');
        console.log(`Found ${allSurveys.rows.length} total surveys in database:\n`);

        allSurveys.rows.forEach((survey, idx) => {
            console.log(`  ${idx + 1}. ${survey.title}`);
        });

        console.log('\n🔍 Checking for patient-focused surveys...\n');

        let deletedCount = 0;

        for (const title of patientSurveyTitles) {
            const result = await pool.query(
                'DELETE FROM surveys WHERE title = $1 RETURNING id, title',
                [title]
            );

            if (result.rows.length > 0) {
                console.log(`✅ Deleted: "${result.rows[0].title}"`);
                deletedCount++;
            }
        }

        // Also check for any survey with "patient" in the title (case insensitive)
        const patternResult = await pool.query(
            `DELETE FROM surveys WHERE LOWER(title) LIKE '%patient%' OR LOWER(description) LIKE '%patient satisfaction%' RETURNING id, title`
        );

        if (patternResult.rows.length > 0) {
            patternResult.rows.forEach(row => {
                console.log(`✅ Deleted (pattern match): "${row.title}"`);
                deletedCount++;
            });
        }

        if (deletedCount === 0) {
            console.log('✅ No patient-focused surveys found. All good!');
        } else {
            console.log(`\n✅ Removed ${deletedCount} patient-focused survey(s)`);
        }

        // Show remaining surveys
        const remaining = await pool.query('SELECT title FROM surveys ORDER BY title');
        console.log('\n📋 Remaining surveys:');
        remaining.rows.forEach((survey, idx) => {
            console.log(`  ${idx + 1}. ${survey.title}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

removePatientSurveys();
