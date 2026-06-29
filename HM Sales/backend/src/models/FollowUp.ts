export type FollowUpPriority = 'low' | 'medium' | 'high';
export type FollowUpTaskType = 'call' | 'email' | 'meeting' | 'todo';

export interface FollowUp {
    id: string;
    lead_id: string;
    user_id: string;
    title: string;
    description?: string;
    due_date: Date;
    priority: FollowUpPriority;
    task_type: FollowUpTaskType;
    is_completed: boolean;
    completed_at?: Date;
    outcome?: string;
    outcome_notes?: string;
    created_at: Date;
}

export interface CreateFollowUpDto {
    lead_id: string;
    title: string;
    description?: string;
    due_date: string;
    priority?: FollowUpPriority;
    task_type?: FollowUpTaskType;
}

export interface UpdateFollowUpDto {
    title?: string;
    description?: string;
    due_date?: string;
    priority?: FollowUpPriority;
    task_type?: FollowUpTaskType;
    is_completed?: boolean;
    outcome?: string;
    outcome_notes?: string;
}

export interface FollowUpWithDetails extends FollowUp {
    lead_name?: string;
    lead_contact?: string;
}
