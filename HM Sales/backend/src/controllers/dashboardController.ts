import { Response } from 'express';
import { ActivityService } from '../services/activityService';
import { FollowUpService } from '../services/followUpService';
import { LeadService } from '../services/leadService';
import { AuthRequest } from '../middleware/auth';
import pool from '../config/database';

export class DashboardController {
    static async getStats(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId!;
            const userRole = req.userRole!;

            // Get lead counts by stage
            let leadStatsQuery = `
        SELECT stage, COUNT(*) as count
        FROM leads
        WHERE status = 'active'
      `;

            const params: any[] = [];
            if (userRole === 'sales_person') {
                leadStatsQuery += ' AND assigned_to = $1';
                params.push(userId);
            }

            leadStatsQuery += ' GROUP BY stage';

            const leadStats = await pool.query(leadStatsQuery, params);

            // Get total leads count
            let totalLeadsQuery = 'SELECT COUNT(*) as total FROM leads WHERE status = \'active\'';
            const totalLeadsParams: any[] = [];

            if (userRole === 'sales_person') {
                totalLeadsQuery += ' AND assigned_to = $1';
                totalLeadsParams.push(userId);
            }

            const totalLeadsResult = await pool.query(totalLeadsQuery, totalLeadsParams);
            const totalLeads = parseInt(totalLeadsResult.rows[0].total);

            // Get activity counts for this month
            let activityQuery = `
        SELECT type, COUNT(*) as count
        FROM activities
        WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_TIMESTAMP)
      `;

            const activityParams: any[] = [];
            if (userRole === 'sales_person') {
                activityQuery += ' AND user_id = $1';
                activityParams.push(userId);
            }

            activityQuery += ' GROUP BY type';

            const activityStats = await pool.query(activityQuery, activityParams);

            // Get pipeline value (estimated)
            let pipelineQuery = `
        SELECT 
          SUM(CASE 
            WHEN stage = 'Closed Won' THEN 50000 
            WHEN stage = 'Proposal' THEN 30000 
            WHEN stage = 'Demo' THEN 15000 
            WHEN stage = 'Qualified' THEN 5000 
            ELSE 1000 
          END) as estimated_value
        FROM leads
        WHERE status = 'active'
      `;

            const pipelineParams: any[] = [];
            if (userRole === 'sales_person') {
                pipelineQuery += ' AND assigned_to = $1';
                pipelineParams.push(userId);
            }

            const pipelineResult = await pool.query(pipelineQuery, pipelineParams);

            // Get won/lost counts
            let winLossQuery = 'SELECT status, COUNT(*) as count FROM leads WHERE status IN (\'won\', \'lost\')';
            const winLossParams: any[] = [];

            if (userRole === 'sales_person') {
                winLossQuery += ' AND assigned_to = $1';
                winLossParams.push(userId);
            }

            winLossQuery += ' GROUP BY status';

            const winLossResult = await pool.query(winLossQuery, winLossParams);

            res.json({
                totalLeads,
                leadsByStage: leadStats.rows,
                activitiesByType: activityStats.rows,
                estimatedPipelineValue: pipelineResult.rows[0]?.estimated_value || 0,
                winLoss: winLossResult.rows,
            });
        } catch (error: any) {
            console.error('Get dashboard stats error:', error);
            res.status(500).json({ error: 'Failed to get dashboard stats' });
        }
    }

    static async getFollowUps(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId!;
            const followUps = await FollowUpService.getFollowUpsByUser(userId, false);
            const overdue = await FollowUpService.getOverdueFollowUps(userId);
            const upcoming = await FollowUpService.getUpcomingFollowUps(userId, 7);

            res.json({
                all: followUps,
                overdue,
                upcoming,
            });
        } catch (error: any) {
            console.error('Get follow-ups error:', error);
            res.status(500).json({ error: 'Failed to get follow-ups' });
        }
    }

    static async getPipelineSummary(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId!;
            const userRole = req.userRole!;

            let query = `
        SELECT 
          stage,
          COUNT(*) as lead_count,
          ARRAY_AGG(
            json_build_object(
              'id', id,
              'practice_name', practice_name,
              'contact_person', contact_person,
              'lead_score', lead_score
            )
          ) as leads
        FROM leads
        WHERE status = 'active'
      `;

            const params: any[] = [];
            if (userRole === 'sales_person') {
                query += ' AND assigned_to = $1';
                params.push(userId);
            }

            query += ' GROUP BY stage ORDER BY lead_count DESC';

            const result = await pool.query(query, params);

            res.json(result.rows);
        } catch (error: any) {
            console.error('Get pipeline summary error:', error);
            res.status(500).json({ error: 'Failed to get pipeline summary' });
        }
    }

    static async getRecentActivity(req: AuthRequest, res: Response): Promise<void> {
        try {
            const userId = req.userId!;
            const userRole = req.userRole!;
            const activities = await ActivityService.getRecentActivities(userId, userRole, 20);

            res.json(activities);
        } catch (error: any) {
            console.error('Get recent activity error:', error);
            res.status(500).json({ error: 'Failed to get recent activity' });
        }
    }
}
