export type PracticeType = 'individual' | 'group_practice' | 'small_clinic' | 'hospital' | 'network';
export type BudgetStatus = 'unknown' | 'approved' | 'pending' | 'no_budget';
export type LeadStatus = 'active' | 'won' | 'lost' | 'nurture';

export interface Lead {
    id: string;
    assigned_to: string;
    practice_name: string;
    contact_person: string;
    email: string;
    phone: string;
    practice_type: PracticeType;
    stage: string;
    lead_score: number;
    status: LeadStatus;
    address?: string;
    city?: string;
    state?: string;
    specialty?: string;
    staff_size?: number;
    current_software?: string;
    budget_status: BudgetStatus;
    timeline?: string;
    notes?: string;
    estimated_value?: number;
    created_at: string;
    updated_at: string;
    assignee_name?: string;
    assignee_email?: string;
}

export interface CreateLeadDto {
    practice_name: string;
    contact_person: string;
    email: string;
    phone: string;
    practice_type: PracticeType;
    assigned_to?: string;
    stage?: string;
    address?: string;
    city?: string;
    state?: string;
    specialty?: string;
    staff_size?: number;
    current_software?: string;
    budget_status?: BudgetStatus;
    timeline?: string;
    notes?: string;
}

export interface LeadScoreBreakdown {
    total_score: number;
    breakdown: {
        practice_type: number;
        budget_status: number;
        stage: number;
        staff_size: number;
        engagement: number;
        survey_completion: number;
        recency: number;
    };
    classification: string;
    recommendation: string;
}
