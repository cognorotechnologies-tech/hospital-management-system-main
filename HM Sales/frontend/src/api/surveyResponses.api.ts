import apiClient from './client';

export interface SurveyResponse {
    id: string;
    survey_id: string;
    lead_id?: string;
    user_id?: string;
    responses: Record<string, any>;
    created_at: string;
    survey_title?: string;
}

export const surveyResponsesApi = {
    create: async (data: { survey_id: string; lead_id?: string; answers: Record<string, any> }) => {
        const response = await apiClient.post('/survey-responses', data);
        return response.data;
    },

    getByLead: async (leadId: string) => {
        const response = await apiClient.get<SurveyResponse[]>(`/survey-responses/lead/${leadId}`);
        return response.data;
    },

    getById: async (id: string) => {
        const response = await apiClient.get<SurveyResponse>(`/survey-responses/${id}`);
        return response.data;
    }
};
