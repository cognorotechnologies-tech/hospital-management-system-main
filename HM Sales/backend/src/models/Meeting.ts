export type LocationType = 'in-person' | 'virtual' | 'phone' | 'hybrid';
export type MeetingStatus = 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
export type MeetingOutcome = 'positive' | 'neutral' | 'negative' | 'follow-up-needed';
export type AttendeeStatus = 'pending' | 'accepted' | 'declined' | 'tentative';
export type VirtualPlatform = 'google-meet' | 'zoom' | 'teams' | 'custom';

export interface Meeting {
    id: string;
    lead_id: string;
    organizer_id: string;
    title: string;
    description?: string;
    agenda?: string;
    start_time: Date;
    end_time: Date;
    duration_minutes?: number;
    timezone: string;
    location_type: LocationType;
    location_address?: string;
    virtual_meeting_url?: string;
    virtual_meeting_id?: string;
    virtual_meeting_platform?: VirtualPlatform;
    status: MeetingStatus;
    meeting_notes?: string;
    outcome?: MeetingOutcome;
    is_recurring: boolean;
    recurrence_rule?: string;
    parent_meeting_id?: string;
    reminder_sent: boolean;
    created_at: Date;
    updated_at: Date;
    cancelled_at?: Date;
    cancellation_reason?: string;
}

export interface MeetingAttendee {
    id: string;
    meeting_id: string;
    user_id?: string;
    email?: string;
    name?: string;
    status: AttendeeStatus;
    is_required: boolean;
    created_at: Date;
}

export interface MeetingAttachment {
    id: string;
    meeting_id: string;
    file_name: string;
    file_url: string;
    file_size?: number;
    file_type?: string;
    uploaded_by?: string;
    created_at: Date;
}

export interface MeetingActionItem {
    id: string;
    meeting_id: string;
    description: string;
    assigned_to?: string;
    due_date?: Date;
    status: 'pending' | 'in-progress' | 'completed';
    created_at: Date;
    completed_at?: Date;
}

export interface CreateMeetingDto {
    lead_id: string;
    title: string;
    description?: string;
    agenda?: string;
    start_time: string;
    end_time: string;
    duration_minutes?: number;
    timezone?: string;
    location_type: LocationType;
    location_address?: string;
    virtual_meeting_url?: string;
    virtual_meeting_platform?: VirtualPlatform;
    is_recurring?: boolean;
    recurrence_rule?: string;
    parent_meeting_id?: string;
    attendees?: Array<{
        user_id?: string;
        email?: string;
        name?: string;
        is_required?: boolean
    }>;
}

export interface UpdateMeetingDto {
    title?: string;
    description?: string;
    agenda?: string;
    start_time?: string;
    end_time?: string;
    timezone?: string;
    location_type?: LocationType;
    location_address?: string;
    virtual_meeting_url?: string;
    meeting_notes?: string;
    status?: MeetingStatus;
    outcome?: MeetingOutcome;
}

export interface MeetingWithDetails extends Meeting {
    organizer_name?: string;
    organizer_email?: string;
    lead_name?: string;
    lead_email?: string;
    lead_practice_name?: string;
    attendees?: MeetingAttendee[];
    action_items?: MeetingActionItem[];
    attachments?: MeetingAttachment[];
}

export interface MeetingFilters {
    status?: MeetingStatus;
    lead_id?: string;
    organizer_id?: string;
    start_date?: string;
    end_date?: string;
    location_type?: LocationType;
}
