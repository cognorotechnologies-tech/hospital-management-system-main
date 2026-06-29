import { Router } from 'express';
import { LeadController } from '../controllers/leadController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', LeadController.createLead);
router.get('/', LeadController.getAllLeads);
router.get('/grouped-by-stage', LeadController.getGroupedByStage);
router.get('/search', LeadController.searchLeads);
router.get('/stage/:stage', LeadController.getLeadsByStage);
router.get('/:id', LeadController.getLeadById);
router.get('/:id/score-breakdown', LeadController.getLeadScoreBreakdown);
router.put('/:id', LeadController.updateLead);
router.patch('/:id/stage', LeadController.updateStage);
router.delete('/:id', LeadController.deleteLead);

export default router;
