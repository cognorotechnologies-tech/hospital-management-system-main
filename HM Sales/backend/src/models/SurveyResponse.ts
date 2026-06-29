// Simple type definitions for Survey Responses
export interface SurveyResponse {
    id: string;
    survey_id: string;
    lead_id?: string;
    user_id?: string;
    responses: Record<string, any>;
    submitted_by?: string;
    submitted_at: Date;
    created_at: Date;
    updated_at: Date;
}

export interface CreateSurveyResponseDto {
    survey_id: string;
    lead_id?: string;
    answers: Record<string, any>;
}

export interface SurveyResponseWithDetails extends SurveyResponse {
    survey_title?: string;
    lead_name?: string;
    submitter_name?: string;
}
