import pool from '../config/database';
import { Activity, CreateActivityDto, UpdateActivityDto, ActivityWithDetails } from '../models/Activity';
import { LeadScoringService } from './leadScoringService';

export class ActivityService {
    static async createActivity(data: CreateActivityDto, userId: string): Promise<Activity> {
        const {
            lead_id,
            type,
            subject,
            description,
            outcome,
            duration_minutes,
            scheduled_at,
            completed_at
        } = data;

        const result = await pool.query(
            `INSERT INTO activities (
        lead_id, user_id, type, subject, description, outcome,
        duration_minutes, scheduled_at, completed_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
            [lead_id, userId, type, subject, description, outcome, duration_minutes, scheduled_at, completed_at]
        );

        const activity = result.rows[0];

        // Recalculate lead score after activity is logged
        try {
            await LeadScoringService.updateLeadScore(lead_id);
        } catch (error) {
            console.error('Error recalculating lead score after activity:', error);
        }

        return activity;
    }

    static async getActivitiesByLead(leadId: string): Promise<ActivityWithDetails[]> {
        const result = await pool.query(
            `SELECT a.*,
              u.first_name || ' ' || u.last_name AS user_name,
              l.practice_name AS lead_name
       FROM activities a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN leads l ON a.lead_id = l.id
       WHERE a.lead_id = $1
       ORDER BY a.created_at DESC`,
            [leadId]
        );

        return result.rows;
    }

    static async getActivitiesByUser(userId: string, limit: number = 50): Promise<ActivityWithDetails[]> {
        const result = await pool.query(
            `SELECT a.*,
              u.first_name || ' ' || u.last_name AS user_name,
              l.practice_name AS lead_name
       FROM activities a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN leads l ON a.lead_id = l.id
       WHERE a.user_id = $1
       ORDER BY a.created_at DESC
       LIMIT $2`,
            [userId, limit]
        );

        return result.rows;
    }

    static async getActivityById(id: string): Promise<ActivityWithDetails | null> {
        const result = await pool.query(
            `SELECT a.*,
              u.first_name || ' ' || u.last_name AS user_name,
              l.practice_name AS lead_name
       FROM activities a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN leads l ON a.lead_id = l.id
       WHERE a.id = $1`,
            [id]
        );

        return result.rows[0] || null;
    }

    static async updateActivity(id: string, data: UpdateActivityDto, userId: string): Promise<Activity> {
        // Verify ownership
        const activity = await this.getActivityById(id);
        if (!activity || activity.user_id !== userId) {
            throw new Error('Activity not found or access denied');
        }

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
            `UPDATE activities SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
            values
        );

        return result.rows[0];
    }

    static async deleteActivity(id: string, userId: string): Promise<void> {
        const result = await pool.query(
            'DELETE FROM activities WHERE id = $1 AND user_id = $2',
            [id, userId]
        );

        if (result.rowCount === 0) {
            throw new Error('Activity not found or access denied');
        }
    }

    static async getRecentActivities(userId: string, userRole: string, limit: number = 20): Promise<ActivityWithDetails[]> {
        let query = `
      SELECT a.*,
             u.first_name || ' ' || u.last_name AS user_name,
             l.practice_name AS lead_name
      FROM activities a
      LEFT JOIN users u ON a.user_id = u.id
      LEFT JOIN leads l ON a.lead_id = l.id
    `;

        const params: any[] = [limit];

        if (userRole === 'sales_person') {
            query += ' WHERE a.user_id = $2';
            params.push(userId);
            query += ' ORDER BY a.created_at DESC LIMIT $1';
        } else {
            query += ' ORDER BY a.created_at DESC LIMIT $1';
        }

        const result = await pool.query(query, params);
        return result.rows;
    }
}
