CREATE TABLE IF NOT EXISTS potential_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source VARCHAR(50) DEFAULT 'Gemini AI',
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    specialty VARCHAR(100),
    social_media JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    is_converted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_potential_leads_city ON potential_leads(city);
CREATE INDEX IF NOT EXISTS idx_potential_leads_specialty ON potential_leads(specialty);
