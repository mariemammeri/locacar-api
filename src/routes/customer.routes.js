import { Router } from 'express';
import { customerController } from '../controllers/customer.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  createCustomerBodySchema,
  customerIdParamSchema,
  patchCustomerBodySchema,
  replaceCustomerBodySchema,
} from '../validators/customer.validator.js';

const router = Router();

router.use(authenticate);

// Lecture : ADMIN et AGENT (tous), CLIENT (son propre profil uniquement)
router.get('/', authorize('ADMIN', 'AGENT', 'CLIENT'), customerController.list);
router.get(
  '/:id',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ params: customerIdParamSchema }),
  customerController.getById
);

// Création & modification : ADMIN ou CLIENT (sur son propre profil)
router.post(
  '/',
  authorize('ADMIN', 'CLIENT'),
  validate({ body: createCustomerBodySchema }),
  customerController.create
);

router.put(
  '/:id',
  authorize('ADMIN', 'CLIENT'),
  validate({ params: customerIdParamSchema, body: replaceCustomerBodySchema }),
  customerController.replace
);

router.patch(
  '/:id',
  authorize('ADMIN', 'CLIENT'),
  validate({ params: customerIdParamSchema, body: patchCustomerBodySchema }),
  customerController.patch
);

// Suppression : ADMIN uniquement
router.delete(
  '/:id',
  authorize('ADMIN'),
  validate({ params: customerIdParamSchema }),
  customerController.remove
);

export default router;