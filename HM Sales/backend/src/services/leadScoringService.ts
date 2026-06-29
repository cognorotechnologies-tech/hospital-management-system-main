import pool from '../config/database';

interface LeadScoreBreakdown {
    total_score: number;
    breakdown: {
        practice_type: number;
        budget_status: number;
        stage: number;
        staff_size: number;
        engagement: number;
        survey_completion: number;
        recency: number;
    };
    classification: string;
    recommendation: string;
}

export class LeadScoringService {
    /**
     * Calculate comprehensive lead score based on multiple factors
     * Score range: 0-100
     */
    static async calculateLeadScore(leadId: string): Promise<number> {
        const breakdown = await this.calculateScoreWithBreakdown(leadId);
        return breakdown.total_score;
    }

    /**
     * Calculate score with detailed breakdown for analytics
     */
    static async calculateScoreWithBreakdown(leadId: string): Promise<LeadScoreBreakdown> {
        // Get lead details
        const leadResult = await pool.query(
            'SELECT * FROM leads WHERE id = $1',
            [leadId]
        );

        if (leadResult.rows.length === 0) {
            throw new Error('Lead not found');
        }

        const lead = leadResult.rows[0];
        let breakdown = {
            practice_type: 0,
            budget_status: 0,
            stage: 0,
            staff_size: 0,
            engagement: 0,
            survey_completion: 0,
            recency: 0
        };

        // 1. Practice Type Scoring (0-40 points)
        const practiceScores: Record<string, number> = {
            'network': 40,
            'hospital': 35,
            'small_clinic': 25,
            'group_practice': 15,
            'individual': 5
        };
        breakdown.practice_type = practiceScores[lead.practice_type] || 0;

        // 2. Budget Status Scoring (-10 to +25 points)
        const budgetScores: Record<string, number> = {
            'approved': 25,
            'pending': 15,
            'unknown': 5,
            'no_budget': -10
        };
        breakdown.budget_status = budgetScores[lead.budget_status] || 0;

        // 3. Stage Scoring (0-40 points)
        const stageScores: Record<string, number> = {
            'Closed Won': 100,  // Instant max if won
            'Negotiation': 40,
            'Proposal Sent': 30,
            'Demo Scheduled': 20,
            'Qualified': 10,
            'New Lead': 0
        };
        breakdown.stage = stageScores[lead.stage] || 0;

        // If Closed Won, return max score immediately
        if (lead.stage === 'Closed Won') {
            return {
                total_score: 100,
                breakdown: { ...breakdown, stage: 100 },
                classification: 'Closed Won',
                recommendation: 'Deal closed successfully!'
            };
        }

        // 4. Staff Size Scoring (0-20 points)
        if (lead.staff_size) {
            if (lead.staff_size >= 100) breakdown.staff_size = 20;
            else if (lead.staff_size >= 50) breakdown.staff_size = 15;
            else if (lead.staff_size >= 25) breakdown.staff_size = 10;
            else if (lead.staff_size >= 10) breakdown.staff_size = 5;
            else breakdown.staff_size = 2;
        }

        // 5. Engagement Scoring (0-30 points) - Based on activity count
        const activityResult = await pool.query(
            'SELECT COUNT(*) as count FROM activities WHERE lead_id = $1',
            [leadId]
        );
        const activityCount = parseInt(activityResult.rows[0].count);
        breakdown.engagement = Math.min(activityCount * 2, 30);

        // 6. Survey Completion Scoring (0-10 points)
        const surveyResult = await pool.query(
            'SELECT COUNT(*) as count FROM survey_responses WHERE lead_id = $1',
            [leadId]
        );
        const surveyCount = parseInt(surveyResult.rows[0].count);
        if (surveyCount > 0) {
            breakdown.survey_completion = 10;
        }

        // 7. Recency Scoring (-5 to +10 points) - Based on last activity
        const recentActivityResult = await pool.query(
            `SELECT MAX(created_at) as last_activity 
             FROM activities 
             WHERE lead_id = $1`,
            [leadId]
        );

        if (recentActivityResult.rows[0].last_activity) {
            const lastActivity = new Date(recentActivityResult.rows[0].last_activity);
            const daysSince = Math.floor((Date.now() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

            if (daysSince <= 7) breakdown.recency = 10;
            else if (daysSince <= 30) breakdown.recency = 5;
            else if (daysSince <= 60) breakdown.recency = 0;
            else breakdown.recency = -5;
        } else {
            // No activities yet - check lead creation date
            const createdAt = new Date(lead.created_at);
            const daysSinceCreation = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24));

            if (daysSinceCreation <= 7) breakdown.recency = 5;
            else breakdown.recency = 0;
        }

        // Calculate total score
        const totalScore = Math.max(0, Math.min(100,
            breakdown.practice_type +
            breakdown.budget_status +
            breakdown.stage +
            breakdown.staff_size +
            breakdown.engagement +
            breakdown.survey_completion +
            breakdown.recency
        ));

        // Determine classification and recommendation
        const { classification, recommendation } = this.getClassification(totalScore);

        return {
            total_score: totalScore,
            breakdown,
            classification,
            recommendation
        };
    }

    /**
     * Update lead score in database
     */
    static async updateLeadScore(leadId: string): Promise<number> {
        const score = await this.calculateLeadScore(leadId);

        await pool.query(
            'UPDATE leads SET lead_score = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            [score, leadId]
        );

        return score;
    }

    /**
     * Recalculate scores for all active leads
     */
    static async recalculateAllScores(): Promise<void> {
        const result = await pool.query(
            "SELECT id FROM leads WHERE status = 'active'"
        );

        for (const row of result.rows) {
            await this.updateLeadScore(row.id);
        }
    }

    /**
     * Get classification and recommendation based on score
     */
    private static getClassification(score: number): { classification: string; recommendation: string } {
        if (score >= 80) {
            return {
                classification: 'Hot Lead',
                recommendation: 'High priority - Follow up immediately within 24 hours'
            };
        } else if (score >= 60) {
            return {
                classification: 'Warm Lead',
                recommendation: 'Good potential - Schedule follow-up within 2-3 days'
            };
        } else if (score >= 40) {
            return {
                classification: 'Qualified Lead',
                recommendation: 'Moderate priority - Maintain regular contact cadence'
            };
        } else if (score >= 20) {
            return {
                classification: 'Developing Lead',
                recommendation: 'Nurture lead - Add to email campaign and check monthly'
            };
        } else {
            return {
                classification: 'Cold Lead',
                recommendation: 'Low priority - Consider long-term nurture or disqualification'
            };
        }
    }

    /**
     * Get score breakdown for display in UI
     */
    static async getScoreBreakdown(leadId: string): Promise<LeadScoreBreakdown> {
        return this.calculateScoreWithBreakdown(leadId);
    }
}
