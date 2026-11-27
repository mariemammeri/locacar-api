import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';

const app = express();

// Sécurité HTTP & CORS imposés (page 11)
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Route de vérification de disponibilité de l'API
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'LocaCar API est opérationnelle',
    timestamp: new Date().toISOString(),
  });
});

// Les routes métier (auth, agencies, vehicles, customers, reservations, statistics, api-docs)
// seront branchées ici aux étapes suivantes.

app.use(notFoundHandler);
app.use(errorHandler);

export default app;