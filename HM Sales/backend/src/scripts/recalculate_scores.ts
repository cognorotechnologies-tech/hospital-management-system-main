
import pool from '../config/database';
import { LeadScoringService } from '../services/leadScoringService';

async function recalculateAllScores() {
    try {
        console.log('Starting lead score recalculation...');

        const client = await pool.connect();
        try {
            const result = await client.query('SELECT id, practice_name FROM leads');
            const totalLeads = result.rows.length;

            console.log(`Found ${totalLeads} leads to process.`);

            let processed = 0;
            let errors = 0;

            for (const lead of result.rows) {
                try {
                    const score = await LeadScoringService.updateLeadScore(lead.id);
                    processed++;
                    process.stdout.write(`\rProcessed ${processed}/${totalLeads} - Updated "${lead.practice_name}" to score ${score}   `);
                } catch (err: any) {
                    console.error(`\nError processing lead ${lead.id}:`, err.message);
                    errors++;
                }
            }

            console.log(`\n\nRecalculation complete!`);
            console.log(`Successfully updated: ${processed}`);
            console.log(`Errors: ${errors}`);

        } finally {
            client.release();
        }

    } catch (error) {
        console.error('Fatal error during recalculation:', error);
    } finally {
        // Close the pool to allow script to exit
        await pool.end();
    }
}

// Run the script
if (require.main === module) {
    recalculateAllScores();
}
