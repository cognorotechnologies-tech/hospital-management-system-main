import pool from '../config/database';
import { FollowUp, CreateFollowUpDto, UpdateFollowUpDto, FollowUpWithDetails } from '../models/FollowUp';

export class FollowUpService {
    static async createFollowUp(data: CreateFollowUpDto, userId: string): Promise<FollowUp> {
        const { lead_id, title, description, due_date, priority = 'medium', task_type = 'todo' } = data;

        const result = await pool.query(
            `INSERT INTO follow_ups (lead_id, user_id, title, description, due_date, priority, task_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
            [lead_id, userId, title, description, due_date, priority, task_type]
        );

        return result.rows[0];
    }

    static async getFollowUpsByUser(userId: string, includeCompleted: boolean = false): Promise<FollowUpWithDetails[]> {
        let query = `
      SELECT f.*,
             l.practice_name AS lead_name,
             l.contact_person AS lead_contact
      FROM follow_ups f
      LEFT JOIN leads l ON f.lead_id = l.id
      WHERE f.user_id = $1
    `;

        if (!includeCompleted) {
            query += ' AND f.is_completed = false';
        }

        query += ' ORDER BY f.due_date ASC';

        const result = await pool.query(query, [userId]);
        return result.rows;
    }

    static async getUpcomingFollowUps(userId: string, days: number = 7): Promise<FollowUpWithDetails[]> {
        const result = await pool.query(
            `SELECT f.*,
              l.practice_name AS lead_name,
              l.contact_person AS lead_contact
       FROM follow_ups f
       LEFT JOIN leads l ON f.lead_id = l.id
       WHERE f.user_id = $1
         AND f.is_completed = false
         AND f.due_date <= NOW() + INTERVAL '${days} days'
       ORDER BY f.due_date ASC`,
            [userId]
        );

        return result.rows;
    }

    static async getOverdueFollowUps(userId: string): Promise<FollowUpWithDetails[]> {
        const result = await pool.query(
            `SELECT f.*,
              l.practice_name AS lead_name,
              l.contact_person AS lead_contact
       FROM follow_ups f
       LEFT JOIN leads l ON f.lead_id = l.id
       WHERE f.user_id = $1
         AND f.is_completed = false
         AND f.due_date < NOW()
       ORDER BY f.due_date ASC`,
            [userId]
        );

        return result.rows;
    }

    static async getFollowUpById(id: string): Promise<FollowUpWithDetails | null> {
        const result = await pool.query(
            `SELECT f.*,
              l.practice_name AS lead_name,
              l.contact_person AS lead_contact
       FROM follow_ups f
       LEFT JOIN leads l ON f.lead_id = l.id
       WHERE f.id = $1`,
            [id]
        );

        return result.rows[0] || null;
    }

    static async updateFollowUp(id: string, data: UpdateFollowUpDto, userId: string): Promise<FollowUp> {
        // Verify ownership
        const followUp = await pool.query('SELECT user_id FROM follow_ups WHERE id = $1', [id]);
        if (followUp.rows.length === 0 || followUp.rows[0].user_id !== userId) {
            throw new Error('Follow-up not found or access denied');
        }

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
        if (data.due_date !== undefined) {
            fields.push(`due_date = $${paramCount++}`);
            values.push(data.due_date);
        }
        if (data.priority !== undefined) {
            fields.push(`priority = $${paramCount++}`);
            values.push(data.priority);
        }
        if (data.task_type !== undefined) {
            fields.push(`task_type = $${paramCount++}`);
            values.push(data.task_type);
        }
        if (data.is_completed !== undefined) {
            fields.push(`is_completed = $${paramCount++}`);
            values.push(data.is_completed);
            if (data.is_completed) {
                fields.push(`completed_at = NOW()`);
            }
        }

        if (data.outcome !== undefined) {
            fields.push(`outcome = $${paramCount++}`);
            values.push(data.outcome);
        }
        if (data.outcome_notes !== undefined) {
            fields.push(`outcome_notes = $${paramCount++}`);
            values.push(data.outcome_notes);
        }

        if (fields.length === 0) {
            throw new Error('No fields to update');
        }

        values.push(id);
        const result = await pool.query(
            `UPDATE follow_ups SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
            values
        );

        return result.rows[0];
    }

    static async deleteFollowUp(id: string, userId: string): Promise<void> {
        const result = await pool.query(
            'DELETE FROM follow_ups WHERE id = $1 AND user_id = $2',
            [id, userId]
        );

        if (result.rowCount === 0) {
            throw new Error('Follow-up not found or access denied');
        }
    }

    static async markAsCompleted(id: string, userId: string, outcome?: string, outcomeNotes?: string): Promise<FollowUp> {
        const result = await pool.query(
            `UPDATE follow_ups
       SET is_completed = true, 
           completed_at = NOW(),
           outcome = $3,
           outcome_notes = $4
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
            [id, userId, outcome || null, outcomeNotes || null]
        );

        if (result.rows.length === 0) {
            throw new Error('Follow-up not found or access denied');
        }

        return result.rows[0];
    }
}
