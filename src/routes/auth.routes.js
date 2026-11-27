import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { loginRateLimiter } from '../middlewares/rate-limit.js';
import { validate } from '../middlewares/validate.js';
import { loginBodySchema, registerBodySchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/register', validate({ body: registerBodySchema }), authController.register);
router.post('/login', loginRateLimiter, validate({ body: loginBodySchema }), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/logout-all', authenticate, authController.logoutAll);
router.get('/me', authenticate, authController.me);

export default router;