import { Router } from 'express';
import { vehicleController } from '../controllers/vehicle.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  createVehicleBodySchema,
  listVehiclesQuerySchema,
  patchVehicleBodySchema,
  replaceVehicleBodySchema,
  vehicleIdParamSchema,
} from '../validators/vehicle.validator.js';

const router = Router();

// Toutes les routes véhicules nécessitent d'être authentifié
router.use(authenticate);

// Lecture : tous les utilisateurs authentifiés (ADMIN, AGENT, CLIENT)
router.get(
  '/',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ query: listVehiclesQuerySchema }),
  vehicleController.list
);

router.get(
  '/:id',
  authorize('ADMIN', 'AGENT', 'CLIENT'),
  validate({ params: vehicleIdParamSchema }),
  vehicleController.getById
);

// Écriture : ADMIN et AGENT
router.post(
  '/',
  authorize('ADMIN', 'AGENT'),
  validate({ body: createVehicleBodySchema }),
  vehicleController.create
);

router.put(
  '/:id',
  authorize('ADMIN', 'AGENT'),
  validate({ params: vehicleIdParamSchema, body: replaceVehicleBodySchema }),
  vehicleController.replace
);

router.patch(
  '/:id',
  authorize('ADMIN', 'AGENT'),
  validate({ params: vehicleIdParamSchema, body: patchVehicleBodySchema }),
  vehicleController.patch
);

// Suppression : ADMIN uniquement
router.delete(
  '/:id',
  authorize('ADMIN'),
  validate({ params: vehicleIdParamSchema }),
  vehicleController.remove
);

export default router;