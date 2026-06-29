import apiClient from './client';
import { FollowUp, CreateFollowUpDto } from '../types/followUp';

export const followUpsApi = {
    getAll: async (includeCompleted = false): Promise<FollowUp[]> => {
        const response = await apiClient.get<FollowUp[]>(
            `/follow-ups?includeCompleted=${includeCompleted}`
        );
        return response.data;
    },

    create: async (data: CreateFollowUpDto): Promise<FollowUp> => {
        const response = await apiClient.post<FollowUp>('/follow-ups', data);
        return response.data;
    },

    update: async (id: string, data: Partial<CreateFollowUpDto>): Promise<FollowUp> => {
        const response = await apiClient.put<FollowUp>(`/follow-ups/${id}`, data);
        return response.data;
    },

    markCompleted: async (id: string, outcome?: string, outcome_notes?: string): Promise<FollowUp> => {
        const response = await apiClient.put<FollowUp>(`/follow-ups/${id}/complete`, { outcome, outcome_notes });
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/follow-ups/${id}`);
    },
};
