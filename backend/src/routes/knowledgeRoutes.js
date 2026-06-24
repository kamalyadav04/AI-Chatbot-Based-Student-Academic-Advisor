import { Router } from 'express';
import * as knowledgeController from '../controllers/knowledgeController.js';

const router = Router();

router.get('/search', knowledgeController.search);
router.get('/', knowledgeController.getAll);

export default router;
