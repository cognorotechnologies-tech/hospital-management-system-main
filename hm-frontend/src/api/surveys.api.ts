import apiClient from './client';
import { Survey, CreateSurveyDto, UpdateSurveyDto } from '../types/survey';

export const surveysApi = {
    getAll: async (): Promise<Survey[]> => {
        const response = await apiClient.get<Survey[]>('/surveys');
        return response.data;
    },

    getById: async (id: string): Promise<Survey> => {
        const response = await apiClient.get<Survey>(`/surveys/${id}`);
        return response.data;
    },

    create: async (data: CreateSurveyDto): Promise<Survey> => {
        const response = await apiClient.post<Survey>('/surveys', data);
        return response.data;
    },

    update: async (id: string, data: UpdateSurveyDto): Promise<Survey> => {
        const response = await apiClient.put<Survey>(`/surveys/${id}`, data);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/surveys/${id}`);
    },

    duplicate: async (id: string): Promise<Survey> => {
        const response = await apiClient.post<Survey>(`/surveys/${id}/duplicate`);
        return response.data;
    },
};
