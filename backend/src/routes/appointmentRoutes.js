import { Router } from 'express';
import * as appointmentController from '../controllers/appointmentController.js';

const router = Router();

router.get('/slots', appointmentController.getSlots);
router.post('/book', appointmentController.bookSlot);
router.get('/', appointmentController.listAppointments);
router.delete('/:id', appointmentController.cancel);

export default router;
