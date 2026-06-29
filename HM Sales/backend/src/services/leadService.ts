import pool from '../config/database';
import { Lead, CreateLeadDto, UpdateLeadDto, LeadWithAssignee } from '../models/Lead';
import { LeadScoringService } from './leadScoringService';

export class LeadService {
    static async createLead(data: CreateLeadDto, userId: string): Promise<Lead> {
        const {
            assigned_to = userId,
            practice_name,
            contact_person,
            email,
            phone,
            website,
            practice_type,
            stage = 'New Lead',
            status = 'active',
            address,
            city,
            state,
            specialty,
            staff_size,
            current_software,
            budget_status = 'unknown',
            timeline,
            notes
        } = data;

        const result = await pool.query(
            `INSERT INTO leads (
        assigned_to, practice_name, contact_person, email, phone, website, practice_type,
        stage, status, address, city, state, specialty, staff_size,
        current_software, budget_status, timeline, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
       RETURNING *`,
            [assigned_to, practice_name, contact_person, email, phone, website, practice_type,
                stage, status, address, city, state, specialty, staff_size,
                current_software, budget_status, timeline, notes]
        );

        const lead = result.rows[0];

        // Calculate and update lead score automatically
        try {
            await LeadScoringService.updateLeadScore(lead.id);
        } catch (error) {
            console.error('Error calculating lead score:', error);
            // Don't fail the lead creation if scoring fails
        }

        return lead;
    }

    static async getAllLeads(userId: string, userRole: string): Promise<LeadWithAssignee[]> {
        let query = `
      SELECT l.*, 
             u.first_name || ' ' || u.last_name AS assignee_name,
             u.email AS assignee_email
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
    `;

        const params: any[] = [];

        // Sales persons only see their own leads
        if (userRole === 'sales_person') {
            query += ' WHERE l.assigned_to = $1';
            params.push(userId);
        }

        query += ' ORDER BY l.created_at DESC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async getAllLeadsWithFilters(
        userId: string,
        userRole: string,
        filters: {
            search?: string;
            stage?: string;
            practiceType?: string;
            assignedTo?: string;
            dateFrom?: string;
            dateTo?: string;
            sortBy?: string;
            sortOrder?: string;
        }
    ): Promise<LeadWithAssignee[]> {
        let query = `
      SELECT l.*, 
             u.first_name || ' ' || u.last_name AS assignee_name,
             u.email AS assignee_email
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
    `;

        const conditions: string[] = [];
        const params: any[] = [];
        let paramCount = 1;

        // Sales persons only see their own leads
        if (userRole === 'sales_person') {
            conditions.push(`l.assigned_to = $${paramCount++}`);
            params.push(userId);
        }

        // Search filter - searches across practice name, contact person, email, phone
        if (filters.search && filters.search.trim()) {
            conditions.push(`(
        l.practice_name ILIKE $${paramCount} OR
        l.contact_person ILIKE $${paramCount} OR
        l.email ILIKE $${paramCount} OR
        l.phone ILIKE $${paramCount}
      )`);
            params.push(`%${filters.search.trim()}%`);
            paramCount++;
        }

        // Stage filter
        if (filters.stage) {
            conditions.push(`l.stage = $${paramCount++}`);
            params.push(filters.stage);
        }

        // Practice type filter
        if (filters.practiceType) {
            conditions.push(`l.practice_type = $${paramCount++}`);
            params.push(filters.practiceType);
        }

        // Assigned to filter (only for admins)
        if (filters.assignedTo && userRole === 'admin') {
            conditions.push(`l.assigned_to = $${paramCount++}`);
            params.push(filters.assignedTo);
        }

        // Date range filter
        if (filters.dateFrom) {
            conditions.push(`l.created_at >= $${paramCount++}`);
            params.push(filters.dateFrom);
        }

        if (filters.dateTo) {
            conditions.push(`l.created_at <= $${paramCount++}`);
            params.push(filters.dateTo);
        }

        // Build WHERE clause
        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        // Sorting - validate sortBy to prevent SQL injection
        const validSortColumns = ['created_at', 'practice_name', 'stage', 'contact_person'];
        const sortBy = validSortColumns.includes(filters.sortBy || '') ? filters.sortBy : 'created_at';
        const sortOrder = filters.sortOrder?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        query += ` ORDER BY l.${sortBy} ${sortOrder}`;

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async getLeadById(id: string, userId: string, userRole: string): Promise<LeadWithAssignee | null> {
        let query = `
      SELECT l.*, 
             u.first_name || ' ' || u.last_name AS assignee_name,
             u.email AS assignee_email
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
      WHERE l.id = $1
    `;

        const params: any[] = [id];

        // Sales persons can only view their own leads
        if (userRole === 'sales_person') {
            query += ' AND l.assigned_to = $2';
            params.push(userId);
        }

        const result = await pool.query(query, params);
        return result.rows[0] || null;
    }

    static async updateLead(id: string, data: UpdateLeadDto, userId: string, userRole: string): Promise<Lead> {
        // Check ownership for sales persons
        if (userRole === 'sales_person') {
            const lead = await this.getLeadById(id, userId, userRole);
            if (!lead) {
                throw new Error('Lead not found or access denied');
            }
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
            `UPDATE leads SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            throw new Error('Lead not found');
        }

        const lead = result.rows[0];

        // Recalculate lead score if relevant fields changed
        const scoreRelevantFields = ['practice_type', 'budget_status', 'stage', 'staff_size'];
        const hasRelevantChanges = Object.keys(data).some(key => scoreRelevantFields.includes(key));

        if (hasRelevantChanges) {
            try {
                await LeadScoringService.updateLeadScore(id);
            } catch (error) {
                console.error('Error recalculating lead score:', error);
            }
        }

        return lead;
    }

    static async deleteLead(id: string, userId: string, userRole: string): Promise<void> {
        // Check ownership for sales persons
        if (userRole === 'sales_person') {
            const lead = await this.getLeadById(id, userId, userRole);
            if (!lead) {
                throw new Error('Lead not found or access denied');
            }
        }

        const result = await pool.query('DELETE FROM leads WHERE id = $1', [id]);
        if (result.rowCount === 0) {
            throw new Error('Lead not found');
        }
    }

    static async searchLeads(searchTerm: string, userId: string, userRole: string): Promise<LeadWithAssignee[]> {
        let query = `
      SELECT l.*, 
             u.first_name || ' ' || u.last_name AS assignee_name,
             u.email AS assignee_email
      FROM leads l
      LEFT JOIN users u ON l.assigned_to = u.id
      WHERE (
        l.practice_name ILIKE $1 OR
        l.contact_person ILIKE $1 OR
        l.email ILIKE $1 OR
        l.phone ILIKE $1
      )
    `;

        const params: any[] = [`%${searchTerm}%`];

        if (userRole === 'sales_person') {
            query += ' AND l.assigned_to = $2';
            params.push(userId);
        }

        query += ' ORDER BY l.created_at DESC LIMIT 50';

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async getLeadsByStage(stage: string, userId: string, userRole: string): Promise<Lead[]> {
        let query = 'SELECT * FROM leads WHERE stage = $1';
        const params: any[] = [stage];

        if (userRole === 'sales_person') {
            query += ' AND assigned_to = $2';
            params.push(userId);
        }

        query += ' ORDER BY created_at DESC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async getLeadsGroupedByStage(userId: string, userRole: string): Promise<Record<string, LeadWithAssignee[]>> {
        const stages = [
            'New Lead',
            'Qualified',
            'Demo Scheduled',
            'Proposal Sent',
            'Negotiation',
            'Closed Won'
        ];

        let query = `
            SELECT l.*, 
                   u.first_name || ' ' || u.last_name AS assignee_name,
                   u.email AS assignee_email
            FROM leads l
            LEFT JOIN users u ON l.assigned_to = u.id
        `;

        const params: any[] = [];

        // Sales persons only see their own leads
        if (userRole === 'sales_person') {
            query += ' WHERE l.assigned_to = $1';
            params.push(userId);
        }

        query += ' ORDER BY l.created_at DESC';

        const result = await pool.query(query, params);
        const allLeads = result.rows;

        // Group by stage
        const grouped: Record<string, LeadWithAssignee[]> = {};
        stages.forEach(stage => {
            grouped[stage] = allLeads.filter((lead: any) => lead.stage === stage);
        });

        return grouped;
    }

    static async logStageChange(leadId: string, newStage: string, userId: string): Promise<void> {
        await pool.query(
            `INSERT INTO activities (lead_id, user_id, type, subject, description)
             VALUES ($1, $2, $3, $4, $5)`,
            [
                leadId,
                userId,
                'note',
                'Stage Changed',
                `Lead moved to ${newStage}`
            ]
        );
    }
}
