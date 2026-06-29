import apiClient from './client';

export interface PotentialLead {
    id: string;
    source: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    state: string;
    specialty: string;
    social_media: Record<string, string>;
    is_converted: boolean;
    created_at: string;
}

export const leadFinderApi = {
    search: async (data: { profession: string; city: string; state: string; division?: string; searchMode?: 'hybrid' | 'ai' }) => {
        const response = await apiClient.post('/lead-finder/search', data);
        return response.data;
    },

    getStored: async (params?: { city?: string }) => {
        const response = await apiClient.get<PotentialLead[]>('/lead-finder', { params });
        return response.data;
    },

    convertToLead: async (id: string) => {
        const response = await apiClient.post(`/lead-finder/${id}/convert`);
        return response.data;
    }
};
