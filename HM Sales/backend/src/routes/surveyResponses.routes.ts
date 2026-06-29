import { Router } from 'express';
import { surveyResponseController } from '../controllers/surveyResponseController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Public route - Create response (no auth required)
router.post('/', surveyResponseController.create);

// Protected routes
router.use(authenticateToken);
router.get('/lead/:leadId', surveyResponseController.getByLead);
router.get('/:id', surveyResponseController.getById);

export default router;
