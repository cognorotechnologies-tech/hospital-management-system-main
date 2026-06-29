import pool from '../config/database';

async function migrate() {
    try {
        console.log('🛠️ Running manual migration...');

        console.log('🗑️ Dropping existing table...');
        await pool.query('DROP TABLE IF EXISTS survey_responses CASCADE');

        console.log('Creating table...');
        await pool.query(`
            CREATE TABLE survey_responses (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                survey_id UUID NOT NULL REFERENCES surveys(id) ON DELETE CASCADE,
                lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
                user_id UUID REFERENCES users(id) ON DELETE SET NULL,
                responses JSONB NOT NULL DEFAULT '{}',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('Creating indexes...');
        await pool.query('CREATE INDEX idx_survey_responses_survey_id ON survey_responses(survey_id)');
        await pool.query('CREATE INDEX idx_survey_responses_lead_id ON survey_responses(lead_id)');
        await pool.query('CREATE INDEX idx_survey_responses_user_id ON survey_responses(user_id)');

        console.log('✅ Migration executed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

migrate();
