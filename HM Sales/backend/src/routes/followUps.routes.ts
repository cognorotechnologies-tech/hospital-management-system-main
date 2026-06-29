import { Router } from 'express';
import { FollowUpController } from '../controllers/followUpController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', FollowUpController.createFollowUp);
router.get('/', FollowUpController.getFollowUpsByUser);
router.put('/:id', FollowUpController.updateFollowUp);
router.put('/:id/complete', FollowUpController.markAsCompleted);
router.delete('/:id', FollowUpController.deleteFollowUp);

export default router;
