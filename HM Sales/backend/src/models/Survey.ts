export type QuestionType = 'text' | 'multiple_choice' | 'rating' | 'yes_no' | 'textarea';

export interface SurveyQuestion {
    id: string;
    type: QuestionType;
    question: string;
    required: boolean;
    options?: string[]; // For multiple_choice
    min_rating?: number; // For rating
    max_rating?: number; // For rating
    order: number;
}

export interface Survey {
    id: string;
    created_by: string;
    title: string;
    description?: string;
    questions: SurveyQuestion[];
    is_template: boolean;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface CreateSurveyDto {
    title: string;
    description?: string;
    questions: Omit<SurveyQuestion, 'id'>[];
    is_template?: boolean;
}

export interface UpdateSurveyDto {
    title?: string;
    description?: string;
    questions?: SurveyQuestion[];
    is_active?: boolean;
}
