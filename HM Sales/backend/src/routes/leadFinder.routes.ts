import { Router } from 'express';
import { LeadFinderController } from '../controllers/leadFinderController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/search', LeadFinderController.search);
router.get('/', LeadFinderController.getStored);
router.post('/:id/convert', LeadFinderController.convertToLead);

export default router;
