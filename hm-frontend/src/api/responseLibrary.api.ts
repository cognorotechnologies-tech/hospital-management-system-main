import apiClient from './client';
import { ResponseItem, CreateResponseDto } from '../types/response';

export const responseLibraryApi = {
    getAll: async (): Promise<ResponseItem[]> => {
        const response = await apiClient.get<ResponseItem[]>('/response-library');
        return response.data;
    },

    getByCategory: async (category: string): Promise<ResponseItem[]> => {
        const response = await apiClient.get<ResponseItem[]>(`/response-library/category/${category}`);
        return response.data;
    },

    search: async (query: string): Promise<ResponseItem[]> => {
        const response = await apiClient.get<ResponseItem[]>(`/response-library/search?q=${encodeURIComponent(query)}`);
        return response.data;
    },

    create: async (data: CreateResponseDto): Promise<ResponseItem> => {
        const response = await apiClient.post<ResponseItem>('/response-library', data);
        return response.data;
    },

    update: async (id: string, data: Partial<CreateResponseDto>): Promise<ResponseItem> => {
        const response = await apiClient.put<ResponseItem>(`/response-library/${id}`, data);
        return response.data;
    },

    incrementUsage: async (id: string): Promise<ResponseItem> => {
        const response = await apiClient.put<ResponseItem>(`/response-library/${id}/increment`, {});
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/response-library/${id}`);
    },
};
