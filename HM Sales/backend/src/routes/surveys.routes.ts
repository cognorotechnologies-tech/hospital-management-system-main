import { Router } from 'express';
import { SurveyController } from '../controllers/surveyController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', SurveyController.createSurvey);
router.get('/', SurveyController.getAllSurveys);
router.get('/:id', SurveyController.getSurveyById);
router.put('/:id', SurveyController.updateSurvey);
router.delete('/:id', SurveyController.deleteSurvey);
router.post('/:id/duplicate', SurveyController.duplicateSurvey);

export default router;
