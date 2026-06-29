import { Router } from 'express';
import { AiController } from '../controllers/aiController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.get('/dashboard-insights', AiController.getDashboardInsights);

export default router;
