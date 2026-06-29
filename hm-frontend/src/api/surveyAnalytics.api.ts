import apiClient from './client';

export interface SurveyStats {
    id: string;
    text: string;
    type: string;
    options: string[];
    answerCounts: Record<string, number>;
}

export interface Opportunity {
    lead: {
        id: string;
        practice_name: string;
        contact_person: string;
    };
    trigger_question: string;
    trigger_answer: string;
    insight: string;
    recommendation: string;
    value: number;
}

export const surveyAnalyticsApi = {
    getStats: async (surveyId: string) => {
        const response = await apiClient.get<SurveyStats[]>(`/analytics/surveys/${surveyId}/stats`);
        return response.data;
    },

    getInsights: async (surveyId: string) => {
        const response = await apiClient.get<Opportunity[]>(`/analytics/surveys/${surveyId}/insights`);
        return response.data;
    }
};
