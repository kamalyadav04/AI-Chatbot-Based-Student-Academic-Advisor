import { Router } from 'express';
import * as recommendationController from '../controllers/recommendationController.js';

const router = Router();

router.post('/courses', recommendationController.getRecommendations);

export default router;
