import { authService } from '../services/auth.service.js';
import {
  getClearRefreshCookieOptions,
  getRefreshCookieOptions,
  REFRESH_COOKIE_NAME,
} from '../utils/refresh-token.js';

export const authController = {
  async register(req, res, next) {
    try {
      const user = await authService.register(req.body);
      res.status(201).json({
        status: 'success',
        message: 'Inscription réussie',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  },

  async login(req, res, next) {
    try {
      const { accessToken, refreshToken, user } = await authService.login(req.body);

      res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());

      res.status(200).json({
        status: 'success',
        data: {
          accessToken,
          user,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async refresh(req, res, next) {
    try {
      const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
      const { accessToken, refreshToken, user } = await authService.refresh(rawToken);

      res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());

      res.status(200).json({
        status: 'success',
        data: {
          accessToken,
          user,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async logout(req, res, next) {
    try {
      const rawToken = req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;
      await authService.logout(rawToken);

      res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  },

  async logoutAll(req, res, next) {
    try {
      await authService.logoutAll(req.user.id);

      res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());
      res.status(200).json({
        status: 'success',
        message: 'Toutes les sessions ont été révoquées',
      });
    } catch (error) {
      next(error);
    }
  },

  async me(req, res, next) {
    try {
      const user = await authService.getMe(req.user.id);
      res.status(200).json({
        status: 'success',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  },
};