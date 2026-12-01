import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  createSchedule,
  deleteSchedule,
  generateScheduleOccurrences,
  getScheduleOccurrences,
  getSchedules,
  pauseSchedule,
  resumeSchedule,
  toggleSchedule,
  updateSchedule,
} from '../controllers/scheduleController.js';

const router = Router();
router.use(requireAuth);

router.get('/', getSchedules);
router.post('/', createSchedule);
router.put('/:id', updateSchedule);
router.patch('/:id/pause', pauseSchedule);
router.patch('/:id/resume', resumeSchedule);
router.patch('/:id/toggle', toggleSchedule);
router.delete('/:id', deleteSchedule);
router.get('/:id/occurrences', getScheduleOccurrences);
router.post('/:id/generate', generateScheduleOccurrences);

export default router;
