import pool from '../config/database';
import { SurveyResponse, CreateSurveyResponseDto, SurveyResponseWithDetails } from '../models/SurveyResponse';
import { LeadScoringService } from './leadScoringService';

export class SurveyResponseService {
    static async createResponse(data: CreateSurveyResponseDto, userId?: string | null): Promise<SurveyResponse> {
        const { survey_id, lead_id, answers } = data;

        const result = await pool.query(
            `INSERT INTO survey_responses (survey_id, lead_id, user_id, responses)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
            [survey_id, lead_id || null, userId || null, JSON.stringify(answers || {})]
        );

        const response = result.rows[0];

        // Recalculate lead score if linked to a lead
        if (lead_id) {
            try {
                await LeadScoringService.updateLeadScore(lead_id);
            } catch (error) {
                console.error('Error recalculating lead score after survey response:', error);
            }
        }

        return response;
    }

    static async getResponsesBySurvey(surveyId: string): Promise<SurveyResponseWithDetails[]> {
        const result = await pool.query(
            `SELECT sr.*,
              s.title AS survey_title,
              l.practice_name AS lead_name,
              u.first_name || ' ' || u.last_name AS submitter_name
       FROM survey_responses sr
       LEFT JOIN surveys s ON sr.survey_id = s.id
       LEFT JOIN leads l ON sr.lead_id = l.id
       LEFT JOIN users u ON sr.user_id = u.id
       WHERE sr.survey_id = $1
       ORDER BY sr.created_at DESC`,
            [surveyId]
        );

        return result.rows;
    }

    static async getResponsesByLead(leadId: string): Promise<SurveyResponseWithDetails[]> {
        const result = await pool.query(
            `SELECT sr.*,
              s.title AS survey_title,
              l.practice_name AS lead_name,
              u.first_name || ' ' || u.last_name AS submitter_name
       FROM survey_responses sr
       LEFT JOIN surveys s ON sr.survey_id = s.id
       LEFT JOIN leads l ON sr.lead_id = l.id
       LEFT JOIN users u ON sr.user_id = u.id
       WHERE sr.lead_id = $1
       ORDER BY sr.created_at DESC`,
            [leadId]
        );

        return result.rows;
    }

    static async getResponseById(id: string): Promise<SurveyResponseWithDetails | null> {
        const result = await pool.query(
            `SELECT sr.*,
              s.title AS survey_title,
              l.practice_name AS lead_name,
              u.first_name || ' ' || u.last_name AS submitter_name
       FROM survey_responses sr
       LEFT JOIN surveys s ON sr.survey_id = s.id
       LEFT JOIN leads l ON sr.lead_id = l.id
       LEFT JOIN users u ON sr.user_id = u.id
       WHERE sr.id = $1`,
            [id]
        );

        return result.rows[0] || null;
    }

    static async deleteResponse(id: string): Promise<void> {
        const result = await pool.query('DELETE FROM survey_responses WHERE id = $1', [id]);
        if (result.rowCount === 0) {
            throw new Error('Response not found');
        }
    }
}
