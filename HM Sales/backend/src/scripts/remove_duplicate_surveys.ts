import pool from '../config/database';

async function removeDuplicateSurveys() {
    try {
        console.log('🧹 Removing duplicate surveys...\n');

        // Find and remove duplicates, keeping only the oldest one for each title
        const result = await pool.query(`
            DELETE FROM surveys
            WHERE id IN (
                SELECT id
                FROM (
                    SELECT id, title,
                           ROW_NUMBER() OVER (PARTITION BY title ORDER BY created_at ASC) as rn
                    FROM surveys
                ) t
                WHERE rn > 1
            )
            RETURNING id, title
        `);

        if (result.rows.length > 0) {
            console.log(`✅ Removed ${result.rows.length} duplicate survey(s):`);
            result.rows.forEach(row => {
                console.log(`   - ${row.title}`);
            });
        } else {
            console.log('✅ No duplicates found!');
        }

        // Show final list
        const remaining = await pool.query(`
            SELECT id, title, created_at 
            FROM surveys 
            ORDER BY title
        `);

        console.log(`\n📋 Final survey list (${remaining.rows.length} total):\n`);
        remaining.rows.forEach((survey, idx) => {
            console.log(`  ${idx + 1}. ${survey.title}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

removeDuplicateSurveys();
