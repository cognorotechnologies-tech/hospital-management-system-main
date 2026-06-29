import { Router } from 'express';
import { ResponseLibraryController } from '../controllers/responseLibraryController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', ResponseLibraryController.createResponse);
router.get('/', ResponseLibraryController.getAllResponses);
router.get('/search', ResponseLibraryController.search);
router.get('/category/:category', ResponseLibraryController.getByCategory);
router.put('/:id/increment', ResponseLibraryController.incrementUsage);
router.put('/:id', ResponseLibraryController.updateResponse);
router.delete('/:id', ResponseLibraryController.deleteResponse);

export default router;
