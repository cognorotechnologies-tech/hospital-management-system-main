// Quick script to run a single migration file
import pool from '../config/database';
import * as fs from 'fs';
import * as path from 'path';

async function runMigration() {
    try {
        const migrationPath = path.join(__dirname, '../migrations/003_create_meetings.sql');
        console.log(`Reading migration: ${migrationPath}`);

        const sql = fs.readFileSync(migrationPath, 'utf-8');

        console.log('Running migration...');
        await pool.query(sql);

        console.log('✅ Migration completed successfully!');
    } catch (error) {
        console.error('❌ Migration failed:', error);
    } finally {
        await pool.end();
    }
}

runMigration();
