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
    scheduled_at?: string;
    completed_at?: string;
    created_at: string;
    user_name?: string;
    lead_name?: string;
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
