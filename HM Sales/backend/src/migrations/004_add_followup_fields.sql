-- Add priority and task_type columns to follow_ups table

DO $$ 
BEGIN 
    -- Create ENUM types if they don't exist
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'follow_up_priority') THEN
        CREATE TYPE follow_up_priority AS ENUM ('low', 'medium', 'high');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'follow_up_task_type') THEN
        CREATE TYPE follow_up_task_type AS ENUM ('call', 'email', 'meeting', 'todo');
    END IF;
END $$;

ALTER TABLE follow_ups 
ADD COLUMN IF NOT EXISTS priority follow_up_priority DEFAULT 'medium',
ADD COLUMN IF NOT EXISTS task_type follow_up_task_type DEFAULT 'todo';

-- Create indexes for filtering
CREATE INDEX IF NOT EXISTS idx_follow_ups_priority ON follow_ups(priority);
CREATE INDEX IF NOT EXISTS idx_follow_ups_task_type ON follow_ups(task_type);
