import { Request, Response } from 'express';
import { LeadFinderService } from '../services/LeadFinderService';

export const LeadFinderController = {
    search: async (req: Request, res: Response) => {
        try {
            // Include division and searchMode in destructuring
            const { profession, city, state, division, searchMode } = req.body;
            if (!profession || !city || !state) {
                res.status(400).json({ message: 'Profession, City, and State are required' });
                return;
            }

            // Pass division and searchMode to service
            const result = await LeadFinderService.findLeads({ profession, city, state, division }, searchMode);
            res.json(result);
        } catch (error: any) {
            console.error('Error finding leads:', error);

            // Handle specific errors from service
            if (error.message?.includes('Limit Exceeded')) {
                res.status(429).json({ message: error.message });
            } else if (error.message?.includes('Not Found')) {
                res.status(404).json({ message: error.message });
            } else {
                res.status(500).json({ message: 'Failed to find leads' });
            }
        }
    },

    getStored: async (req: Request, res: Response) => {
        try {
            const result = await LeadFinderService.getStoredLeads(req.query);
            res.json(result);
        } catch (error) {
            console.error('Error fetching stored leads:', error);
            res.status(500).json({ message: 'Failed to fetch stored leads' });
        }
    },

    convertToLead: async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const newLead = await LeadFinderService.convertToLead(id);
            res.json(newLead);
        } catch (error) {
            console.error('Error converting lead:', error);
            res.status(500).json({ message: 'Failed to convert lead' });
        }
    }
};
