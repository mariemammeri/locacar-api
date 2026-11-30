import { Router } from 'express';
import { statisticsController } from '../controllers/statistics.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { reservationStatsQuerySchema } from '../validators/statistics.validator.js';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/general', statisticsController.general);
router.get(
  '/reservations',
  validate({ query: reservationStatsQuerySchema }),
  statisticsController.reservations
);

export default router;