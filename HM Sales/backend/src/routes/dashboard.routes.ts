import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/stats', DashboardController.getStats);
router.get('/follow-ups', DashboardController.getFollowUps);
router.get('/pipeline', DashboardController.getPipelineSummary);
router.get('/recent-activity', DashboardController.getRecentActivity);

export default router;
