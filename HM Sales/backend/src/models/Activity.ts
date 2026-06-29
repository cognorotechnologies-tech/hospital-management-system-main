export type ActivityType = 'call' | 'email' | 'meeting' | 'note' | 'demo' | 'proposal';

export interface Activity {
    id: string;
    lead_id: string;
    user_id: string;
    type: ActivityType;
    subject: string;
    description?: string;
    outcome?: string;
    duration_minutes?: number;
    scheduled_at?: Date;
    completed_at?: Date;
    created_at: Date;
}

export interface CreateActivityDto {
    lead_id: string;
    type: ActivityType;
    subject: string;
    description?: string;
    outcome?: string;
    duration_minutes?: number;
    scheduled_at?: string;
    completed_at?: string;
}

export interface UpdateActivityDto {
    subject?: string;
    description?: string;
    outcome?: string;
    duration_minutes?: number;
    scheduled_at?: string;
    completed_at?: string;
}

export interface ActivityWithDetails extends Activity {
    user_name?: string;
    lead_name?: string;
}
