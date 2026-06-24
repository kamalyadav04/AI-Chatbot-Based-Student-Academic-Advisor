import { Router } from 'express';
import * as chatController from '../controllers/chatController.js';

const router = Router();

router.post('/sessions', chatController.createSession);
router.get('/sessions/:sessionId', chatController.getSession);
router.post('/message', chatController.sendMessage);
router.post('/stream', chatController.streamChat);

export default router;
