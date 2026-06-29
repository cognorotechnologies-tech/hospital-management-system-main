export type QuestionType = 'text' | 'textarea' | 'multiple_choice' | 'checkbox' | 'rating' | 'yes_no' | 'range';

export interface SurveyQuestion {
    id: string;
    question_text: string;
    question_type: QuestionType;
    options?: string[];
    required: boolean;
    order_index: number;
}

export interface Survey {
    id: string;
    title: string;
    description?: string;
    questions: SurveyQuestion[];
    is_template: boolean;
    created_by: string;
    created_at: string;
    updated_at: string;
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
}
