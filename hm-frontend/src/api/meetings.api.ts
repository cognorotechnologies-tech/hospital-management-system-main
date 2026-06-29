import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export interface Meeting {
    id: string;
    lead_id: string;
    organizer_id: string;
    title: string;
    description?: string;
    agenda?: string;
    start_time: string;
    end_time: string;
    duration_minutes?: number;
    timezone: string;
    location_type: 'in-person' | 'virtual' | 'phone' | 'hybrid';
    location_address?: string;
    virtual_meeting_url?: string;
    virtual_meeting_id?: string;
    virtual_meeting_platform?: 'google-meet' | 'zoom' | 'teams' | 'custom';
    status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
    meeting_notes?: string;
    outcome?: 'positive' | 'neutral' | 'negative' | 'follow-up-needed';
    is_recurring: boolean;
    recurrence_rule?: string;
    parent_meeting_id?: string;
    reminder_sent: boolean;
    created_at: string;
    updated_at: string;
    cancelled_at?: string;
    cancellation_reason?: string;
    organizer_name?: string;
    organizer_email?: string;
    lead_name?: string;
    lead_email?: string;
    lead_practice_name?: string;
    attendees?: MeetingAttendee[];
    action_items?: MeetingActionItem[];
    attachments?: MeetingAttachment[];
}

export interface MeetingAttendee {
    id: string;
    meeting_id: string;
    user_id?: string;
    email?: string;
    name?: string;
    status: 'pending' | 'accepted' | 'declined' | 'tentative';
    is_required: boolean;
    created_at: string;
}

export interface MeetingAttachment {
    id: string;
    meeting_id: string;
    file_name: string;
    file_url: string;
    file_size?: number;
    file_type?: string;
    uploaded_by?: string;
    created_at: string;
}

export interface MeetingActionItem {
    id: string;
    meeting_id: string;
    description: string;
    assigned_to?: string;
    due_date?: string;
    status: 'pending' | 'in-progress' | 'completed';
    created_at: string;
    completed_at?: string;
}

export interface CreateMeetingDto {
    lead_id: string;
    title: string;
    description?: string;
    agenda?: string;
    start_time: string;
    end_time: string;
    timezone?: string;
    location_type: 'in-person' | 'virtual' | 'phone' | 'hybrid';
    location_address?: string;
    virtual_meeting_url?: string;
    virtual_meeting_platform?: 'google-meet' | 'zoom' | 'teams' | 'custom';
    attendees?: Array<{
        user_id?: string;
        email?: string;
        name?: string;
        is_required?: boolean;
    }>;
}

export interface UpdateMeetingDto {
    title?: string;
    description?: string;
    agenda?: string;
    start_time?: string;
    end_time?: string;
    timezone?: string;
    location_type?: 'in-person' | 'virtual' | 'phone' | 'hybrid';
    location_address?: string;
    virtual_meeting_url?: string;
    meeting_notes?: string;
    status?: 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
    outcome?: 'positive' | 'neutral' | 'negative' | 'follow-up-needed';
}

export const meetingsApi = {
    // Get all meetings
    getAll: async (filters?: {
        status?: string;
        lead_id?: string;
        organizer_id?: string;
        start_date?: string;
        end_date?: string;
        location_type?: string;
    }): Promise<Meeting[]> => {
        const params = new URLSearchParams();
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });
        }
        const response = await api.get(`/meetings?${params.toString()}`);
        return response.data;
    },

    // Get upcoming meetings
    getUpcoming: async (limit?: number): Promise<Meeting[]> => {
        const response = await api.get(`/meetings/upcoming${limit ? `?limit=${limit}` : ''}`);
        return response.data;
    },

    // Get meeting by ID
    getById: async (id: string): Promise<Meeting> => {
        const response = await api.get(`/meetings/${id}`);
        return response.data;
    },

    // Get meetings for a lead
    getByLeadId: async (leadId: string): Promise<Meeting[]> => {
        const response = await api.get(`/meetings/lead/${leadId}`);
        return response.data;
    },

    // Create meeting
    create: async (data: CreateMeetingDto): Promise<Meeting> => {
        const response = await api.post('/meetings', data);
        return response.data;
    },

    // Update meeting
    update: async (id: string, data: UpdateMeetingDto): Promise<Meeting> => {
        const response = await api.put(`/meetings/${id}`, data);
        return response.data;
    },

    // Complete meeting
    complete: async (id: string, notes?: string, outcome?: string): Promise<Meeting> => {
        const response = await api.post(`/meetings/${id}/complete`, { notes, outcome });
        return response.data;
    },

    // Cancel meeting
    cancel: async (id: string, reason?: string): Promise<Meeting> => {
        const response = await api.post(`/meetings/${id}/cancel`, { reason });
        return response.data;
    },

    // Delete meeting
    delete: async (id: string): Promise<void> => {
        await api.delete(`/meetings/${id}`);
    },

    // Add action item
    addActionItem: async (meetingId: string, description: string, assignedTo?: string, dueDate?: string): Promise<MeetingActionItem> => {
        const response = await api.post(`/meetings/${meetingId}/action-items`, {
            description,
            assigned_to: assignedTo,
            due_date: dueDate
        });
        return response.data;
    },

    // Update action item status
    updateActionItemStatus: async (itemId: string, status: 'pending' | 'in-progress' | 'completed'): Promise<MeetingActionItem> => {
        const response = await api.put(`/meetings/action-items/${itemId}`, { status });
        return response.data;
    },

    // Add attendee
    addAttendee: async (meetingId: string, data: { user_id?: string; email?: string; name?: string; is_required?: boolean }): Promise<MeetingAttendee> => {
        const response = await api.post(`/meetings/${meetingId}/attendees`, data);
        return response.data;
    }
};
