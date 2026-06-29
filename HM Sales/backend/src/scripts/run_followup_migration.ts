import pool from '../config/database';
import fs from 'fs';
import path from 'path';

async function runMigration() {
    try {
        console.log('Running migration: 004_add_followup_fields.sql');

        const sqlPath = path.join(__dirname, '../migrations/004_add_followup_fields.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        await pool.query(sql);

        console.log('✅ Migration completed successfully');
    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        await pool.end();
    }
}

runMigration();
