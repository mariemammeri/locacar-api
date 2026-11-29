import { Router } from 'express';
import { agencyController } from '../controllers/agency.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  agencyIdParamSchema,
  createAgencyBodySchema,
  patchAgencyBodySchema,
  replaceAgencyBodySchema,
} from '../validators/agency.validator.js';

const router = Router();

// Toutes les routes d'agences nécessitent d'être authentifié
router.use(authenticate);

// Lecture : ADMIN, AGENT, CLIENT
router.get('/', authorize('ADMIN', 'AGENT', 'CLIENT'), agencyController.list);
router.get(
  '/:id',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ params: agencyIdParamSchema }),
  agencyController.getById
);

// Écriture : ADMIN uniquement
router.post(
  '/',
  authorize('ADMIN'),
  validate({ body: createAgencyBodySchema }),
  agencyController.create
);

router.put(
  '/:id',
  authorize('ADMIN'),
  validate({ params: agencyIdParamSchema, body: replaceAgencyBodySchema }),
  agencyController.replace
);

router.patch(
  '/:id',
  authorize('ADMIN'),
  validate({ params: agencyIdParamSchema, body: patchAgencyBodySchema }),
  agencyController.patch
);

router.delete(
  '/:id',
  authorize('ADMIN'),
  validate({ params: agencyIdParamSchema }),
  agencyController.remove
);

export default router;