import pool from '../config/database';
import { Survey, CreateSurveyDto, UpdateSurveyDto } from '../models/Survey';
import { v4 as uuidv4 } from 'uuid';

export class SurveyService {
    static async createSurvey(data: CreateSurveyDto, userId: string): Promise<Survey> {
        const { title, description, questions, is_template = false } = data;

        // Add IDs to questions
        const questionsWithIds = questions.map((q, index) => ({
            ...q,
            id: uuidv4(),
            order: index
        }));

        const result = await pool.query(
            `INSERT INTO surveys (created_by, title, description, questions, is_template)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [userId, title, description, JSON.stringify(questionsWithIds), is_template]
        );

        return result.rows[0];
    }

    static async getAllSurveys(includeInactive: boolean = false): Promise<Survey[]> {
        let query = 'SELECT * FROM surveys';

        if (!includeInactive) {
            query += ' WHERE is_active = true';
        }

        query += ' ORDER BY created_at DESC';

        const result = await pool.query(query);
        return result.rows;
    }

    static async getSurveyTemplates(): Promise<Survey[]> {
        const result = await pool.query(
            'SELECT * FROM surveys WHERE is_template = true AND is_active = true ORDER BY created_at DESC'
        );

        return result.rows;
    }

    static async getSurveyById(id: string): Promise<Survey | null> {
        const result = await pool.query('SELECT * FROM surveys WHERE id = $1', [id]);
        return result.rows[0] || null;
    }

    static async updateSurvey(id: string, data: UpdateSurveyDto, userId: string): Promise<Survey> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (data.title !== undefined) {
            fields.push(`title = $${paramCount++}`);
            values.push(data.title);
        }
        if (data.description !== undefined) {
            fields.push(`description = $${paramCount++}`);
            values.push(data.description);
        }
        if (data.questions !== undefined) {
            fields.push(`questions = $${paramCount++}`);
            values.push(JSON.stringify(data.questions));
        }
        if (data.is_active !== undefined) {
            fields.push(`is_active = $${paramCount++}`);
            values.push(data.is_active);
        }

        if (fields.length === 0) {
            throw new Error('No fields to update');
        }

        values.push(id);
        const result = await pool.query(
            `UPDATE surveys SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            throw new Error('Survey not found');
        }

        return result.rows[0];
    }

    static async deleteSurvey(id: string): Promise<void> {
        const result = await pool.query('DELETE FROM surveys WHERE id = $1', [id]);
        if (result.rowCount === 0) {
            throw new Error('Survey not found');
        }
    }
    static async duplicateSurvey(id: string, userId: string): Promise<Survey> {
        const original = await this.getSurveyById(id);
        if (!original) {
            throw new Error('Survey not found');
        }

        const newData: CreateSurveyDto = {
            title: `Copy of ${original.title}`,
            description: original.description,
            questions: original.questions,
            is_template: false
        };

        return this.createSurvey(newData, userId);
    }
}
