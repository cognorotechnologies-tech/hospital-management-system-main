import { Router } from 'express';
import { surveyAnalyticsController } from '../controllers/surveyAnalyticsController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

router.get('/:surveyId/stats', surveyAnalyticsController.getStats);
router.get('/:surveyId/insights', surveyAnalyticsController.getInsights);

export default router;
