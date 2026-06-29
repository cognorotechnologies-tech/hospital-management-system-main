import pool from '../config/database';
import {
    Meeting,
    MeetingWithDetails,
    CreateMeetingDto,
    UpdateMeetingDto,
    MeetingFilters,
    MeetingAttendee,
    MeetingActionItem
} from '../models/Meeting';

class MeetingService {
    // Get all meetings with optional filters
    async getAll(userId: string, userRole: string, filters?: MeetingFilters): Promise<MeetingWithDetails[]> {
        let query = `
            SELECT 
                m.*,
                u.first_name || ' ' || u.last_name as organizer_name,
                u.email as organizer_email,
                l.practice_name as lead_practice_name,
                l.contact_person as lead_name,
                l.email as lead_email
            FROM meetings m
            LEFT JOIN users u ON m.organizer_id = u.id
            LEFT JOIN leads l ON m.lead_id = l.id
            WHERE 1=1
        `;

        const params: any[] = [];
        let paramCount = 1;

        // Role-based filtering
        if (userRole !== 'admin' && userRole !== 'sales_manager') {
            query += ` AND m.organizer_id = $${paramCount}`;
            params.push(userId);
            paramCount++;
        }

        // Apply filters
        if (filters?.status) {
            query += ` AND m.status = $${paramCount}`;
            params.push(filters.status);
            paramCount++;
        }

        if (filters?.lead_id) {
            query += ` AND m.lead_id = $${paramCount}`;
            params.push(filters.lead_id);
            paramCount++;
        }

        if (filters?.organizer_id) {
            query += ` AND m.organizer_id = $${paramCount}`;
            params.push(filters.organizer_id);
            paramCount++;
        }

        if (filters?.start_date) {
            query += ` AND m.start_time >= $${paramCount}`;
            params.push(filters.start_date);
            paramCount++;
        }

        if (filters?.end_date) {
            query += ` AND m.start_time <= $${paramCount}`;
            params.push(filters.end_date);
            paramCount++;
        }

        if (filters?.location_type) {
            query += ` AND m.location_type = $${paramCount}`;
            params.push(filters.location_type);
            paramCount++;
        }

        query += ' ORDER BY m.start_time ASC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    // Get upcoming meetings
    async getUpcoming(userId: string, userRole: string, limit: number = 10): Promise<MeetingWithDetails[]> {
        const filters: MeetingFilters = {
            status: 'scheduled',
            start_date: new Date().toISOString()
        };

        const meetings = await this.getAll(userId, userRole, filters);
        return meetings.slice(0, limit);
    }

    // Get meeting by ID with details
    async getById(id: string): Promise<MeetingWithDetails | null> {
        const query = `
            SELECT 
                m.*,
                u.first_name || ' ' || u.last_name as organizer_name,
                u.email as organizer_email,
                l.practice_name as lead_practice_name,
                l.contact_person as lead_name,
                l.email as lead_email
            FROM meetings m
            LEFT JOIN users u ON m.organizer_id = u.id
            LEFT JOIN leads l ON m.lead_id = l.id
            WHERE m.id = $1
        `;

        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        const meeting = result.rows[0];

        // Get attendees
        const attendeesResult = await pool.query(
            'SELECT * FROM meeting_attendees WHERE meeting_id = $1',
            [id]
        );
        meeting.attendees = attendeesResult.rows;

        // Get action items
        const actionItemsResult = await pool.query(
            'SELECT * FROM meeting_action_items WHERE meeting_id = $1 ORDER BY created_at DESC',
            [id]
        );
        meeting.action_items = actionItemsResult.rows;

        // Get attachments
        const attachmentsResult = await pool.query(
            'SELECT * FROM meeting_attachments WHERE meeting_id = $1 ORDER BY created_at DESC',
            [id]
        );
        meeting.attachments = attachmentsResult.rows;

        return meeting;
    }

    // Create new meeting
    async create(data: CreateMeetingDto, organizerId: string): Promise<Meeting> {
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Calculate duration
            const startTime = new Date(data.start_time);
            const endTime = new Date(data.end_time);
            const durationMinutes = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));

            // Use provided virtual meeting URL or generate placeholder if none provided
            let virtualMeetingUrl = null;
            let virtualMeetingId = null;

            if (data.location_type === 'virtual') {
                // Use user-provided URL if available, otherwise generate placeholder
                virtualMeetingUrl = data.virtual_meeting_url || `https://meet.google.com/${this.generateMeetingId()}`;

                if (!data.virtual_meeting_url) {
                    // If we generated it, extract the ID
                    virtualMeetingId = virtualMeetingUrl.split('/').pop() || null;
                }
            }

            // Insert meeting
            const meetingQuery = `
                INSERT INTO meetings (
                    lead_id, organizer_id, title, description, agenda,
                    start_time, end_time, duration_minutes, timezone,
                    location_type, location_address,
                    virtual_meeting_url, virtual_meeting_id, virtual_meeting_platform,
                    is_recurring, recurrence_rule, parent_meeting_id
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
                RETURNING *
            `;

            const meetingResult = await client.query(meetingQuery, [
                data.lead_id,
                organizerId,
                data.title,
                data.description || null,
                data.agenda || null,
                data.start_time,
                data.end_time,
                durationMinutes,
                data.timezone || 'UTC',
                data.location_type,
                data.location_address || null,
                virtualMeetingUrl,
                virtualMeetingId,
                data.virtual_meeting_platform || null
            ]);

            const meeting = meetingResult.rows[0];

            // Add attendees if provided
            if (data.attendees && data.attendees.length > 0) {
                for (const attendee of data.attendees) {
                    await client.query(
                        `INSERT INTO meeting_attendees (meeting_id, user_id, email, name, is_required)
                         VALUES ($1, $2, $3, $4, $5)`,
                        [
                            meeting.id,
                            attendee.user_id || null,
                            attendee.email || null,
                            attendee.name || null,
                            attendee.is_required !== false
                        ]
                    );
                }
            }

            await client.query('COMMIT');
            return meeting;

        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Update meeting
    async update(id: string, data: UpdateMeetingDto): Promise<Meeting | null> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (data.title !== undefined) {
            fields.push(`title = $${paramCount}`);
            values.push(data.title);
            paramCount++;
        }

        if (data.description !== undefined) {
            fields.push(`description = $${paramCount}`);
            values.push(data.description);
            paramCount++;
        }

        if (data.agenda !== undefined) {
            fields.push(`agenda = $${paramCount}`);
            values.push(data.agenda);
            paramCount++;
        }

        if (data.start_time !== undefined) {
            fields.push(`start_time = $${paramCount}`);
            values.push(data.start_time);
            paramCount++;
        }

        if (data.end_time !== undefined) {
            fields.push(`end_time = $${paramCount}`);
            values.push(data.end_time);
            paramCount++;
        }

        if (data.timezone !== undefined) {
            fields.push(`timezone = $${paramCount}`);
            values.push(data.timezone);
            paramCount++;
        }

        if (data.location_type !== undefined) {
            fields.push(`location_type = $${paramCount}`);
            values.push(data.location_type);
            paramCount++;
        }

        if (data.location_address !== undefined) {
            fields.push(`location_address = $${paramCount}`);
            values.push(data.location_address);
            paramCount++;
        }

        if (data.virtual_meeting_url !== undefined) {
            fields.push(`virtual_meeting_url = $${paramCount}`);
            values.push(data.virtual_meeting_url);
            paramCount++;
        }

        if (data.meeting_notes !== undefined) {
            fields.push(`meeting_notes = $${paramCount}`);
            values.push(data.meeting_notes);
            paramCount++;
        }

        if (data.status !== undefined) {
            fields.push(`status = $${paramCount}`);
            values.push(data.status);
            paramCount++;
        }

        if (data.outcome !== undefined) {
            fields.push(`outcome = $${paramCount}`);
            values.push(data.outcome);
            paramCount++;
        }

        if (fields.length === 0) {
            return this.getById(id) as Promise<Meeting>;
        }

        values.push(id);
        const query = `
            UPDATE meetings
            SET ${fields.join(', ')}
            WHERE id = $${paramCount}
            RETURNING *
        `;

        const result = await pool.query(query, values);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    // Cancel meeting
    async cancel(id: string, reason?: string): Promise<Meeting | null> {
        const query = `
            UPDATE meetings
            SET status = 'cancelled',
                cancelled_at = CURRENT_TIMESTAMP,
                cancellation_reason = $1
            WHERE id = $2
            RETURNING *
        `;

        const result = await pool.query(query, [reason || null, id]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    // Complete meeting
    async complete(id: string, notes?: string, outcome?: string): Promise<Meeting | null> {
        const query = `
            UPDATE meetings
            SET status = 'completed',
                meeting_notes = COALESCE($1, meeting_notes),
                outcome = COALESCE($2, outcome)
            WHERE id = $3
            RETURNING *
        `;

        const result = await pool.query(query, [notes || null, outcome || null, id]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    // Delete meeting
    async delete(id: string): Promise<boolean> {
        const result = await pool.query('DELETE FROM meetings WHERE id = $1', [id]);
        return (result.rowCount ?? 0) > 0;
    }

    // Get meetings for a lead
    async getByLeadId(leadId: string): Promise<MeetingWithDetails[]> {
        const query = `
            SELECT 
                m.*,
                u.first_name || ' ' || u.last_name as organizer_name,
                u.email as organizer_email
            FROM meetings m
            LEFT JOIN users u ON m.organizer_id = u.id
            WHERE m.lead_id = $1
            ORDER BY m.start_time DESC
        `;

        const result = await pool.query(query, [leadId]);
        return result.rows;
    }

    // Add action item to meeting
    async addActionItem(meetingId: string, description: string, assignedTo?: string, dueDate?: string): Promise<MeetingActionItem> {
        const query = `
            INSERT INTO meeting_action_items (meeting_id, description, assigned_to, due_date)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;

        const result = await pool.query(query, [
            meetingId,
            description,
            assignedTo || null,
            dueDate || null
        ]);

        return result.rows[0];
    }

    // Update action item status
    async updateActionItem(itemId: string, status: 'pending' | 'in-progress' | 'completed'): Promise<MeetingActionItem | null> {
        const completedAt = status === 'completed' ? 'CURRENT_TIMESTAMP' : 'NULL';

        const query = `
            UPDATE meeting_action_items
            SET status = $1,
                completed_at = ${completedAt}
            WHERE id = $2
            RETURNING *
        `;

        const result = await pool.query(query, [status, itemId]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    // Add attendee to meeting
    async addAttendee(meetingId: string, userId?: string, email?: string, name?: string, isRequired: boolean = true): Promise<MeetingAttendee> {
        const query = `
            INSERT INTO meeting_attendees (meeting_id, user_id, email, name, is_required)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;

        const result = await pool.query(query, [
            meetingId,
            userId || null,
            email || null,
            name || null,
            isRequired
        ]);

        return result.rows[0];
    }

    // Generate a random meeting ID for Google Meet-style URLs
    private generateMeetingId(): string {
        const chars = 'abcdefghijklmnopqrstuvwxyz';
        const length = 10;
        let result = '';

        for (let i = 0; i < 3; i++) {
            let segment = '';
            for (let j = 0; j < Math.floor(length / 3); j++) {
                segment += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            result += segment;
            if (i < 2) result += '-';
        }

        return result;
    }
}

export default new MeetingService();
