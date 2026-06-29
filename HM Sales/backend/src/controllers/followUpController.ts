import { Response } from 'express';
import { FollowUpService } from '../services/followUpService';
import { AuthRequest } from '../middleware/auth';
import { CreateFollowUpDto, UpdateFollowUpDto } from '../models/FollowUp';

export class FollowUpController {
    static async createFollowUp(req: AuthRequest, res: Response): Promise<void> {
        try {
            const followUpData: CreateFollowUpDto = req.body;
            const followUp = await FollowUpService.createFollowUp(followUpData, req.userId!);
            res.status(201).json(followUp);
        } catch (error: any) {
            console.error('Create follow-up error:', error);
            res.status(500).json({ error: 'Failed to create follow-up' });
        }
    }

    static async getFollowUpsByUser(req: AuthRequest, res: Response): Promise<void> {
        try {
            const includeCompleted = req.query.includeCompleted === 'true';
            const followUps = await FollowUpService.getFollowUpsByUser(req.userId!, includeCompleted);
            res.json(followUps);
        } catch (error: any) {
            console.error('Get follow-ups error:', error);
            res.status(500).json({ error: 'Failed to get follow-ups' });
        }
    }

    static async updateFollowUp(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const updateData: UpdateFollowUpDto = req.body;

            const followUp = await FollowUpService.updateFollowUp(id, updateData, req.userId!);
            res.json(followUp);
        } catch (error: any) {
            console.error('Update follow-up error:', error);
            if (error.message.includes('not found') || error.message.includes('access denied')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to update follow-up' });
            }
        }
    }

    static async markAsCompleted(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const followUp = await FollowUpService.markAsCompleted(id, req.userId!);
            res.json(followUp);
        } catch (error: any) {
            console.error('Mark follow-up as completed error:', error);
            if (error.message.includes('not found') || error.message.includes('access denied')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to mark follow-up as completed' });
            }
        }
    }

    static async deleteFollowUp(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            await FollowUpService.deleteFollowUp(id, req.userId!);
            res.json({ message: 'Follow-up deleted successfully' });
        } catch (error: any) {
            console.error('Delete follow-up error:', error);
            if (error.message.includes('not found') || error.message.includes('access denied')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to delete follow-up' });
            }
        }
    }
}
