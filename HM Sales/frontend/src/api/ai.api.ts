import apiClient from './client';

export const aiApi = {
    getDashboardInsights: async () => {
        const response = await apiClient.get('/ai/dashboard-insights');
        return response.data;
    },
};
