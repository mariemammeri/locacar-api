import { Router } from 'express';
import { reservationController } from '../controllers/reservation.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  createReservationBodySchema,
  listReservationsQuerySchema,
  recentReservationsQuerySchema,
  reservationIdParamSchema,
} from '../validators/reservation.validator.js';

const router = Router();

router.use(authenticate);

// Route /recent AVANT /:id !
router.get(
  '/recent',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ query: recentReservationsQuerySchema }),
  reservationController.recent
);

router.get(
  '/',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ query: listReservationsQuerySchema }),
  reservationController.list
);

router.get(
  '/:id',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ params: reservationIdParamSchema }),
  reservationController.getById
);

router.post(
  '/',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ body: createReservationBodySchema }),
  reservationController.create
);

router.patch(
  '/:id/cancel',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ params: reservationIdParamSchema }),
  reservationController.cancel
);

router.patch(
  '/:id/confirm',
  authorize('ADMIN', 'AGENT'),
  validate({ params: reservationIdParamSchema }),
  reservationController.confirm
);

router.patch(
  '/:id/complete',
  authorize('ADMIN', 'AGENT'),
  validate({ params: reservationIdParamSchema }),
  reservationController.complete
);

export default router;