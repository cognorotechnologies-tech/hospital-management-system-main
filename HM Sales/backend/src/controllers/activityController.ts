import { Response } from 'express';
import { ActivityService } from '../services/activityService';
import { AuthRequest } from '../middleware/auth';
import { CreateActivityDto, UpdateActivityDto } from '../models/Activity';

export class ActivityController {
    static async createActivity(req: AuthRequest, res: Response): Promise<void> {
        try {
            const activityData: CreateActivityDto = req.body;
            const activity = await ActivityService.createActivity(activityData, req.userId!);
            res.status(201).json(activity);
        } catch (error: any) {
            console.error('Create activity error:', error);
            res.status(500).json({ error: 'Failed to create activity' });
        }
    }

    static async getActivitiesByLead(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { leadId } = req.params;
            const activities = await ActivityService.getActivitiesByLead(leadId);
            res.json(activities);
        } catch (error: any) {
            console.error('Get activities by lead error:', error);
            res.status(500).json({ error: 'Failed to get activities' });
        }
    }

    static async getActivityById(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const activity = await ActivityService.getActivityById(id);

            if (!activity) {
                res.status(404).json({ error: 'Activity not found' });
                return;
            }

            res.json(activity);
        } catch (error: any) {
            console.error('Get activity by ID error:', error);
            res.status(500).json({ error: 'Failed to get activity' });
        }
    }

    static async updateActivity(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const updateData: UpdateActivityDto = req.body;

            const activity = await ActivityService.updateActivity(id, updateData, req.userId!);
            res.json(activity);
        } catch (error: any) {
            console.error('Update activity error:', error);
            if (error.message.includes('not found') || error.message.includes('access denied')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to update activity' });
            }
        }
    }

    static async deleteActivity(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            await ActivityService.deleteActivity(id, req.userId!);
            res.json({ message: 'Activity deleted successfully' });
        } catch (error: any) {
            console.error('Delete activity error:', error);
            if (error.message.includes('not found') || error.message.includes('access denied')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to delete activity' });
            }
        }
    }
}
