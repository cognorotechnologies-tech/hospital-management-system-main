import { Response } from 'express';
import { SurveyService } from '../services/surveyService';
import { AuthRequest } from '../middleware/auth';
import { CreateSurveyDto, UpdateSurveyDto } from '../models/Survey';

export class SurveyController {
    static async createSurvey(req: AuthRequest, res: Response): Promise<void> {
        try {
            const surveyData: CreateSurveyDto = req.body;
            const survey = await SurveyService.createSurvey(surveyData, req.userId!);
            res.status(201).json(survey);
        } catch (error: any) {
            console.error('Create survey error:', error);
            res.status(500).json({ error: 'Failed to create survey' });
        }
    }

    static async getAllSurveys(req: AuthRequest, res: Response): Promise<void> {
        try {
            const surveys = await SurveyService.getAllSurveys();
            res.json(surveys);
        } catch (error: any) {
            console.error('Get all surveys error:', error);
            res.status(500).json({ error: 'Failed to get surveys' });
        }
    }

    static async getSurveyById(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const survey = await SurveyService.getSurveyById(id);

            if (!survey) {
                res.status(404).json({ error: 'Survey not found' });
                return;
            }

            res.json(survey);
        } catch (error: any) {
            console.error('Get survey by ID error:', error);
            res.status(500).json({ error: 'Failed to get survey' });
        }
    }

    static async updateSurvey(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const updateData: UpdateSurveyDto = req.body;

            const survey = await SurveyService.updateSurvey(id, updateData, req.userId!);
            res.json(survey);
        } catch (error: any) {
            console.error('Update survey error:', error);
            if (error.message === 'Survey not found') {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to update survey' });
            }
        }
    }

    static async deleteSurvey(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            await SurveyService.deleteSurvey(id);
            res.json({ message: 'Survey deleted successfully' });
        } catch (error: any) {
            console.error('Delete survey error:', error);
            if (error.message === 'Survey not found') {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: 'Failed to delete survey' });
            }
        }
    }

    static async duplicateSurvey(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const survey = await SurveyService.duplicateSurvey(id, req.userId!);
            res.status(201).json(survey);
        } catch (error: any) {
            console.error('Duplicate survey error:', error);
            res.status(500).json({ error: 'Failed to duplicate survey' });
        }
    }
}
