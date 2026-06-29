import { Response } from 'express';
import { ResponseLibraryService } from '../services/responseLibraryService';
import { AuthRequest } from '../middleware/auth';
import { CreateResponseDto, UpdateResponseDto } from '../models/ResponseLibrary';

export class ResponseLibraryController {
    static async createResponse(req: AuthRequest, res: Response): Promise<void> {
        try {
            const responseData: CreateResponseDto = req.body;
            const response = await ResponseLibraryService.createResponse(responseData, req.userId!);
            res.status(201).json(response);
        } catch (error: any) {
            console.error('Create response error:', error);
            res.status(500).json({ error: 'Failed to create response' });
        }
    }

    static async getAllResponses(req: AuthRequest, res: Response): Promise<void> {
        try {
            const responses = await ResponseLibraryService.getAllResponses();
            res.json(responses);
        } catch (error: any) {
            console.error('Get all responses error:', error);
            res.status(500).json({ error: 'Failed to get responses' });
        }
    }

    static async getByCategory(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { category } = req.params;
            const responses = await ResponseLibraryService.getResponsesByCategory(category);
            res.json(responses);
        } catch (error: any) {
            console.error('Get responses by category error:', error);
            res.status(500).json({ error: 'Failed to get responses' });
        }
    }

    static async search(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { q } = req.query;

            if (!q || typeof q !== 'string') {
                res.status(400).json({ error: 'Search query required' });
                return;
            }

            const responses = await ResponseLibraryService.searchResponses(q);
            res.json(responses);
        } catch (error: any) {
            console.error('Search responses error:', error);
            res.status(500).json({ error: 'Failed to search responses' });
        }
    }

    static async incrementUsage(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const response = await ResponseLibraryService.incrementUsageCount(id);
            res.json(response);
        } catch (error: any) {
            console.error('Increment usage error:', error);
            res.status(500).json({ error: 'Failed to increment usage' });
        }
    }

    static async updateResponse(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const updateData: UpdateResponseDto = req.body;

            const response = await ResponseLibraryService.updateResponse(id, updateData);
            res.json(response);
        } catch (error: any) {
            console.error('Update response error:', error);
            if (error.message === 'Response not found') {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to update response' });
            }
        }
    }

    static async deleteResponse(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            await ResponseLibraryService.deleteResponse(id);
            res.json({ message: 'Response deleted successfully' });
        } catch (error: any) {
            console.error('Delete response error:', error);
            if (error.message === 'Response not found') {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to delete response' });
            }
        }
    }
}
