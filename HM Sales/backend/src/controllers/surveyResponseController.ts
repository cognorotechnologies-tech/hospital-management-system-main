import { Request, Response } from 'express';
import pool from '../config/database';
import { CreateSurveyResponseDto } from '../models/SurveyResponse';
import { AuthRequest } from '../middleware/auth';
import { SurveyResponseService } from '../services/surveyResponseService';

export const surveyResponseController = {
    create: async (req: Request, res: Response) => {
        try {
            const { survey_id, lead_id, answers } = req.body as CreateSurveyResponseDto;
            // Access userId safely - it will be undefined for public submissions
            const user_id = (req as AuthRequest).userId || null;

            if (!survey_id) {
                res.status(400).json({ message: 'Survey ID is required' });
                return;
            }

            const result = await SurveyResponseService.createResponse(
                { survey_id, lead_id, answers },
                user_id
            );

            res.status(201).json(result);
        } catch (error) {
            console.error('Error creating survey response:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    getByLead: async (req: Request, res: Response) => {
        try {
            const { leadId } = req.params;

            const result = await pool.query(
                `SELECT sr.*, s.title as survey_title 
         FROM survey_responses sr
         JOIN surveys s ON sr.survey_id = s.id
         WHERE sr.lead_id = $1
         ORDER BY sr.created_at DESC`,
                [leadId]
            );

            res.json(result.rows);
        } catch (error) {
            console.error('Error fetching survey responses for lead:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    },

    getById: async (req: Request, res: Response) => {
        try {
            const { id } = req.params;
            const result = await pool.query('SELECT * FROM survey_responses WHERE id = $1', [id]);

            if (result.rows.length === 0) {
                res.status(404).json({ message: 'Survey response not found' });
                return;
            }

            res.json(result.rows[0]);
        } catch (error) {
            console.error('Error fetching survey response:', error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
};
