import pool from '../config/database';
import { ResponseLibraryItem, CreateResponseDto, UpdateResponseDto } from '../models/ResponseLibrary';

export class ResponseLibraryService {
    static async createResponse(data: CreateResponseDto, userId: string): Promise<ResponseLibraryItem> {
        const { category, scenario, response_text } = data;

        const result = await pool.query(
            `INSERT INTO response_library (category, scenario, response_text, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
            [category, scenario, response_text, userId]
        );

        return result.rows[0];
    }

    static async getAllResponses(activeOnly: boolean = true): Promise<ResponseLibraryItem[]> {
        let query = 'SELECT * FROM response_library';

        if (activeOnly) {
            query += ' WHERE is_active = true';
        }

        query += ' ORDER BY category, scenario';

        const result = await pool.query(query);
        return result.rows;
    }

    static async getResponsesByCategory(category: string): Promise<ResponseLibraryItem[]> {
        const result = await pool.query(
            'SELECT * FROM response_library WHERE category = $1 AND is_active = true ORDER BY scenario',
            [category]
        );

        return result.rows;
    }

    static async searchResponses(searchTerm: string): Promise<ResponseLibraryItem[]> {
        const result = await pool.query(
            `SELECT * FROM response_library
       WHERE is_active = true
         AND (scenario ILIKE $1 OR response_text ILIKE $1)
       ORDER BY usage_count DESC, scenario
       LIMIT 20`,
            [`%${searchTerm}%`]
        );

        return result.rows;
    }

    static async getResponseById(id: string): Promise<ResponseLibraryItem | null> {
        const result = await pool.query('SELECT * FROM response_library WHERE id = $1', [id]);
        return result.rows[0] || null;
    }

    static async updateResponse(id: string, data: UpdateResponseDto): Promise<ResponseLibraryItem> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined) {
                fields.push(`${key} = $${paramCount++}`);
                values.push(value);
            }
        });

        if (fields.length === 0) {
            throw new Error('No fields to update');
        }

        values.push(id);
        const result = await pool.query(
            `UPDATE response_library SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            throw new Error('Response not found');
        }

        return result.rows[0];
    }

    static async incrementUsageCount(id: string): Promise<void> {
        await pool.query(
            'UPDATE response_library SET usage_count = usage_count + 1 WHERE id = $1',
            [id]
        );
    }

    static async deleteResponse(id: string): Promise<void> {
        const result = await pool.query('DELETE FROM response_library WHERE id = $1', [id]);
        if (result.rowCount === 0) {
            throw new Error('Response not found');
        }
    }
}
