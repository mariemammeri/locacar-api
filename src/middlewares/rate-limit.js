import rateLimit from 'express-rate-limit';

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // 5 tentatives maximum
  skipSuccessfulRequests: true, // Seules les tentatives échouées consomment le quota
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      status: 'error',
      message: 'Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes.',
    });
  },
});