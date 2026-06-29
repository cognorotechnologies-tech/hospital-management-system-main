import { Router } from 'express';
import { ActivityController } from '../controllers/activityController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', ActivityController.createActivity);
router.get('/lead/:leadId', ActivityController.getActivitiesByLead);
router.get('/:id', ActivityController.getActivityById);
router.put('/:id', ActivityController.updateActivity);
router.delete('/:id', ActivityController.deleteActivity);

export default router;
