import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import meetingService from '../services/meetingService';
import { CreateMeetingDto, UpdateMeetingDto, MeetingFilters } from '../models/Meeting';

export class MeetingController {
    // Get all meetings with optional filters
    async getAllMeetings(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;
            const userRole = req.userRole;

            if (!userId || !userRole) {
                res.status(401).json({ error: 'Unauthorized' });
                return;
            }

            const filters: MeetingFilters = {
                status: req.query.status as any,
                lead_id: req.query.lead_id as string,
                organizer_id: req.query.organizer_id as string,
                start_date: req.query.start_date as string,
                end_date: req.query.end_date as string,
                location_type: req.query.location_type as any
            };

            const meetings = await meetingService.getAll(userId, userRole, filters);
            res.json(meetings);
        } catch (error) {
            console.error('Error fetching meetings:', error);
            res.status(500).json({ error: 'Failed to fetch meetings' });
        }
    }

    // Get upcoming meetings
    async getUpcomingMeetings(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;
            const userRole = req.userRole;

            if (!userId || !userRole) {
                res.status(401).json({ error: 'Unauthorized' });
                return;
            }

            const limit = parseInt(req.query.limit as string) || 10;
            const meetings = await meetingService.getUpcoming(userId, userRole, limit);
            res.json(meetings);
        } catch (error) {
            console.error('Error fetching upcoming meetings:', error);
            res.status(500).json({ error: 'Failed to fetch upcoming meetings' });
        }
    }

    // Get meeting by ID
    async getMeetingById(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const meeting = await meetingService.getById(id);

            if (!meeting) {
                res.status(404).json({ error: 'Meeting not found' });
                return;
            }

            res.json(meeting);
        } catch (error) {
            console.error('Error fetching meeting:', error);
            res.status(500).json({ error: 'Failed to fetch meeting' });
        }
    }

    // Get meetings for a specific lead
    async getMeetingsByLead(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { leadId } = req.params;
            const meetings = await meetingService.getByLeadId(leadId);
            res.json(meetings);
        } catch (error) {
            console.error('Error fetching meetings for lead:', error);
            res.status(500).json({ error: 'Failed to fetch meetings' });
        }
    }

    // Create new meeting
    async createMeeting(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId;

            if (!userId) {
                res.status(401).json({ error: 'Unauthorized' });
                return;
            }

            const data: CreateMeetingDto = req.body;

            // Validate required fields
            if (!data.lead_id || !data.title || !data.start_time || !data.end_time || !data.location_type) {
                res.status(400).json({
                    error: 'Missing required fields: lead_id, title, start_time, end_time, location_type'
                });
                return;
            }

            const meeting = await meetingService.create(data, userId);
            res.status(201).json(meeting);
        } catch (error) {
            console.error('Error creating meeting:', error);
            res.status(500).json({ error: 'Failed to create meeting' });
        }
    }

    // Update meeting
    async updateMeeting(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const data: UpdateMeetingDto = req.body;

            const meeting = await meetingService.update(id, data);

            if (!meeting) {
                res.status(404).json({ error: 'Meeting not found' });
                return;
            }

            res.json(meeting);
        } catch (error) {
            console.error('Error updating meeting:', error);
            res.status(500).json({ error: 'Failed to update meeting' });
        }
    }

    // Complete meeting
    async completeMeeting(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { notes, outcome } = req.body;

            const meeting = await meetingService.complete(id, notes, outcome);

            if (!meeting) {
                res.status(404).json({ error: 'Meeting not found' });
                return;
            }

            res.json(meeting);
        } catch (error) {
            console.error('Error completing meeting:', error);
            res.status(500).json({ error: 'Failed to complete meeting' });
        }
    }

    // Cancel meeting
    async cancelMeeting(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { reason } = req.body;

            const meeting = await meetingService.cancel(id, reason);

            if (!meeting) {
                res.status(404).json({ error: 'Meeting not found' });
                return;
            }

            res.json(meeting);
        } catch (error) {
            console.error('Error cancelling meeting:', error);
            res.status(500).json({ error: 'Failed to cancel meeting' });
        }
    }

    // Delete meeting
    async deleteMeeting(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const deleted = await meetingService.delete(id);

            if (!deleted) {
                res.status(404).json({ error: 'Meeting not found' });
                return;
            }

            res.status(204).send();
        } catch (error) {
            console.error('Error deleting meeting:', error);
            res.status(500).json({ error: 'Failed to delete meeting' });
        }
    }

    // Add action item
    async addActionItem(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { description, assigned_to, due_date } = req.body;

            if (!description) {
                res.status(400).json({ error: 'Description is required' });
                return;
            }

            const actionItem = await meetingService.addActionItem(id, description, assigned_to, due_date);
            res.status(201).json(actionItem);
        } catch (error) {
            console.error('Error adding action item:', error);
            res.status(500).json({ error: 'Failed to add action item' });
        }
    }

    // Update action item status
    async updateActionItemStatus(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { itemId } = req.params;
            const { status } = req.body;

            if (!status || !['pending', 'in-progress', 'completed'].includes(status)) {
                res.status(400).json({ error: 'Invalid status' });
                return;
            }

            const actionItem = await meetingService.updateActionItem(itemId, status);

            if (!actionItem) {
                res.status(404).json({ error: 'Action item not found' });
                return;
            }

            res.json(actionItem);
        } catch (error) {
            console.error('Error updating action item:', error);
            res.status(500).json({ error: 'Failed to update action item' });
        }
    }

    // Add attendee
    async addAttendee(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { user_id, email, name, is_required } = req.body;

            const attendee = await meetingService.addAttendee(id, user_id, email, name, is_required);
            res.status(201).json(attendee);
        } catch (error) {
            console.error('Error adding attendee:', error);
            res.status(500).json({ error: 'Failed to add attendee' });
        }
    }
}

export default new MeetingController();
