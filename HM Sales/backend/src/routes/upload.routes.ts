import { Router } from 'express';
import multer from 'multer';
import { uploadLeads } from '../controllers/upload.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.post('/leads/upload', authenticateToken, upload.single('file'), uploadLeads);

export default router;
