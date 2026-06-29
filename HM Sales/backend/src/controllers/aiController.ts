import { Request, Response } from 'express';
import { GeminiService } from '../services/GeminiService';
import pool from '../config/database'; // Assuming direct DB access for now for simplicity in aggregating stats

export const AiController = {
    getDashboardInsights: async (req: Request, res: Response) => {
        try {
            // 1. Gather Data (Quick Aggregation)
            const leadsCountResult = await pool.query('SELECT COUNT(*) FROM leads');
            const leadsByStageResult = await pool.query('SELECT stage, COUNT(*) as count FROM leads GROUP BY stage');
            const recentActivitiesResult = await pool.query('SELECT type, description, created_at FROM activities ORDER BY created_at DESC LIMIT 5');

            const dashboardData = {
                totalLeads: parseInt(leadsCountResult.rows[0].count),
                leadsByStage: leadsByStageResult.rows,
                recentActivities: recentActivitiesResult.rows
            };

            // 2. Ask Gemini
            const insights = await GeminiService.generateDashboardInsights(dashboardData);

            // 3. Return result
            res.json({ insights });
        } catch (error) {
            console.error('Error getting AI insights:', error);
            res.status(500).json({ message: 'Failed to generate insights' });
        }
    }
};
