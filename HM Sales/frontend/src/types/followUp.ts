export type FollowUpPriority = 'low' | 'medium' | 'high';
export type FollowUpTaskType = 'call' | 'email' | 'meeting' | 'todo';

export interface FollowUp {
    id: string;
    lead_id: string;
    user_id: string;
    title: string;
    description?: string;
    due_date: string;
    priority: FollowUpPriority;
    task_type: FollowUpTaskType;
    is_completed: boolean;
    completed_at?: string;
    outcome?: string;
    outcome_notes?: string;
    created_at: string;
    lead_name?: string;
    user_name?: string;
}

export interface CreateFollowUpDto {
    lead_id: string;
    title: string;
    description?: string;
    due_date: string;
    priority: FollowUpPriority;
    task_type: FollowUpTaskType;
}
