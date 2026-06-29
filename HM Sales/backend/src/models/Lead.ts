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
    website?: string;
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
    created_at: Date;
    updated_at: Date;
}

export interface CreateLeadDto {
    assigned_to?: string;
    practice_name: string;
    contact_person: string;
    email: string;
    phone: string;
    website?: string;
    practice_type: PracticeType;
    stage?: string;
    status?: LeadStatus;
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

export interface UpdateLeadDto {
    assigned_to?: string;
    practice_name?: string;
    contact_person?: string;
    email?: string;
    phone?: string;
    website?: string;
    practice_type?: PracticeType;
    stage?: string;
    status?: LeadStatus;
    address?: string;
    city?: string;
    state?: string;
    specialty?: string;
    staff_size?: number;
    current_software?: string;
    budget_status?: BudgetStatus;
    timeline?: string;
    notes?: string;
    lead_score?: number;
}

export interface LeadWithAssignee extends Lead {
    assignee_name?: string;
    assignee_email?: string;
}
