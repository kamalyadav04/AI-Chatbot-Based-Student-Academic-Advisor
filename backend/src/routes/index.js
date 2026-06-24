import { Router } from 'express';
import chatRoutes from './chatRoutes.js';
import knowledgeRoutes from './knowledgeRoutes.js';
import recommendationRoutes from './recommendationRoutes.js';
import appointmentRoutes from './appointmentRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import configRoutes from './configRoutes.js';

const router = Router();

router.use('/config', configRoutes);
router.use('/chat', chatRoutes);
router.use('/knowledge', knowledgeRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/analytics', analyticsRoutes);

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
