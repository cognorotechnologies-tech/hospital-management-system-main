import apiClient from './client';
import { Lead, CreateLeadDto, LeadScoreBreakdown } from '../types/lead';

export interface LeadFilters {
    search?: string;
    stage?: string;
    practiceType?: string;
    assignedTo?: string;
    dateFrom?: string;
    dateTo?: string;
    sortBy?: string;
    sortOrder?: string;
}

export const leadsApi = {
    getAll: async (filters?: LeadFilters): Promise<Lead[]> => {
        // Build query string from filters
        const params = new URLSearchParams();
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });
        }
        const queryString = params.toString();
        const url = queryString ? `/leads?${queryString}` : '/leads';

        const response = await apiClient.get<Lead[]>(url);
        return response.data;
    },

    getById: async (id: string): Promise<Lead> => {
        const response = await apiClient.get<Lead>(`/leads/${id}`);
        return response.data;
    },

    create: async (data: CreateLeadDto): Promise<Lead> => {
        const response = await apiClient.post<Lead>('/leads', data);
        return response.data;
    },

    update: async (id: string, data: Partial<CreateLeadDto>): Promise<Lead> => {
        const response = await apiClient.put<Lead>(`/leads/${id}`, data);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/leads/${id}`);
    },

    search: async (query: string): Promise<Lead[]> => {
        const response = await apiClient.get<Lead[]>(`/leads/search?q=${encodeURIComponent(query)}`);
        return response.data;
    },

    getByStage: async (stage: string): Promise<Lead[]> => {
        const response = await apiClient.get<Lead[]>(`/leads/stage/${encodeURIComponent(stage)}`);
        return response.data;
    },

    getScoreBreakdown: async (id: string): Promise<LeadScoreBreakdown> => {
        const response = await apiClient.get<LeadScoreBreakdown>(`/leads/${id}/score-breakdown`);
        return response.data;
    },
};
