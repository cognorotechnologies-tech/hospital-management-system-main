import fs from 'fs';
import path from 'path';
import pool from '../config/database';

async function runMigrations() {
    try {
        console.log('🔄 Running database migrations...\n');

        const migrationsDir = path.join(__dirname, '../migrations');
        const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

        for (const file of files) {
            console.log(`📝 Executing migration: ${file}`);
            const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');

            await pool.query(sql);
            console.log(`✅ Migration ${file} completed\n`);
        }

        console.log('✅ All migrations completed successfully!\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

runMigrations();
