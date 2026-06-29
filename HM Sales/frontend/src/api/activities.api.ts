import apiClient from './client';
import { Activity, CreateActivityDto } from '../types/activity';

export const activitiesApi = {
    getByLead: async (leadId: string): Promise<Activity[]> => {
        const response = await apiClient.get<Activity[]>(`/activities/lead/${leadId}`);
        return response.data;
    },

    create: async (data: CreateActivityDto): Promise<Activity> => {
        const response = await apiClient.post<Activity>('/activities', data);
        return response.data;
    },

    update: async (id: string, data: Partial<CreateActivityDto>): Promise<Activity> => {
        const response = await apiClient.put<Activity>(`/activities/${id}`, data);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/activities/${id}`);
    },
};
