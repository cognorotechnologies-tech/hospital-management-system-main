import { Response } from 'express';
import { LeadService } from '../services/leadService';
import { LeadScoringService } from '../services/leadScoringService';
import { AuthRequest } from '../middleware/auth';
import { CreateLeadDto, UpdateLeadDto } from '../models/Lead';

export class LeadController {
    static async createLead(req: AuthRequest, res: Response): Promise<void> {
        try {
            const leadData: CreateLeadDto = req.body;
            const lead = await LeadService.createLead(leadData, req.userId!);
            res.status(201).json(lead);
        } catch (error: any) {
            console.error('Create lead error:', error);
            res.status(500).json({ error: 'Failed to create lead' });
        }
    }

    static async getAllLeads(req: AuthRequest, res: Response): Promise<void> {
        try {
            // Extract filter parameters from query string
            const filters = {
                search: req.query.search as string,
                stage: req.query.stage as string,
                practiceType: req.query.practiceType as string,
                assignedTo: req.query.assignedTo as string,
                dateFrom: req.query.dateFrom as string,
                dateTo: req.query.dateTo as string,
                sortBy: (req.query.sortBy as string) || 'created_at',
                sortOrder: (req.query.sortOrder as string) || 'DESC'
            };

            const leads = await LeadService.getAllLeadsWithFilters(
                req.userId!,
                req.userRole!,
                filters
            );
            res.json(leads);
        } catch (error: any) {
            console.error('Get all leads error:', error);
            res.status(500).json({ error: 'Failed to get leads' });
        }
    }

    static async getLeadById(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const lead = await LeadService.getLeadById(id, req.userId!, req.userRole!);

            if (!lead) {
                res.status(404).json({ error: 'Lead not found' });
                return;
            }

            res.json(lead);
        } catch (error: any) {
            console.error('Get lead by ID error:', error);
            res.status(500).json({ error: 'Failed to get lead' });
        }
    }

    static async updateLead(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const updateData: UpdateLeadDto = req.body;

            const lead = await LeadService.updateLead(id, updateData, req.userId!, req.userRole!);
            res.json(lead);
        } catch (error: any) {
            console.error('Update lead error:', error);
            if (error.message.includes('not found') || error.message.includes('access denied')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to update lead' });
            }
        }
    }

    static async deleteLead(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            await LeadService.deleteLead(id, req.userId!, req.userRole!);
            res.json({ message: 'Lead deleted successfully' });
        } catch (error: any) {
            console.error('Delete lead error:', error);
            if (error.message.includes('not found') || error.message.includes('access denied')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to delete lead' });
            }
        }
    }

    static async searchLeads(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { q } = req.query;

            if (!q || typeof q !== 'string') {
                res.status(400).json({ error: 'Search query required' });
                return;
            }

            const leads = await LeadService.searchLeads(q, req.userId!, req.userRole!);
            res.json(leads);
        } catch (error: any) {
            console.error('Search leads error:', error);
            res.status(500).json({ error: 'Failed to search leads' });
        }
    }

    static async getLeadsByStage(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { stage } = req.params;
            const leads = await LeadService.getLeadsByStage(stage, req.userId!, req.userRole!);
            res.json(leads);
        } catch (error: any) {
            console.error('Get leads by stage error:', error);
            res.status(500).json({ error: 'Failed to get leads by stage' });
        }
    }

    static async updateStage(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { stage } = req.body;

            if (!stage) {
                res.status(400).json({ error: 'Stage is required' });
                return;
            }

            // Update the lead stage
            const updatedLead = await LeadService.updateLead(
                id,
                { stage },
                req.userId!,
                req.userRole!
            );

            // Log the stage change as an activity
            await LeadService.logStageChange(id, stage, req.userId!);

            res.json(updatedLead);
        } catch (error: any) {
            console.error('Update stage error:', error);
            if (error.message.includes('not found') || error.message.includes('access denied')) {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to update stage' });
            }
        }
    }

    static async getGroupedByStage(req: AuthRequest, res: Response): Promise<void> {
        try {
            const groupedLeads = await LeadService.getLeadsGroupedByStage(req.userId!, req.userRole!);
            res.json(groupedLeads);
        } catch (error: any) {
            console.error('Get grouped leads error:', error);
            res.status(500).json({ error: 'Failed to get grouped leads' });
        }
    }

    static async getLeadScoreBreakdown(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;

            // Verify lead access
            const lead = await LeadService.getLeadById(id, req.userId!, req.userRole!);
            if (!lead) {
                res.status(404).json({ error: 'Lead not found' });
                return;
            }

            const breakdown = await LeadScoringService.getScoreBreakdown(id);
            res.json(breakdown);
        } catch (error: any) {
            console.error('Get lead score breakdown error:', error);
            res.status(500).json({ error: 'Failed to get lead score breakdown' });
        }
    }
}
