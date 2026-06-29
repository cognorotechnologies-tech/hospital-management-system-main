import pool from '../config/database';

async function fixDatabase() {
    try {
        console.log('Applying manual DB fix...');
        await pool.query('ALTER TABLE leads ADD COLUMN IF NOT EXISTS website TEXT;');
        console.log('✅ Successfully added website column to leads table');
    } catch (error) {
        console.error('❌ Error applying fix:', error);
    } finally {
        await pool.end();
    }
}

fixDatabase();
