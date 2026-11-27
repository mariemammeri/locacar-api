import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    status: 'error',
    message: `Route introuvable : ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      status: 'error',
      message: 'Erreur de validation',
      details: err.flatten().fieldErrors,
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target)
        ? err.meta.target.join(', ')
        : err.meta?.target || 'champ unique';
      return res.status(409).json({
        status: 'error',
        message: `Conflit : une ressource avec cette valeur existe déjà (${target})`,
      });
    }

    if (err.code === 'P2025') {
      return res.status(404).json({
        status: 'error',
        message: 'Ressource introuvable',
      });
    }

    if (err.code === 'P2003') {
      return res.status(400).json({
        status: 'error',
        message: 'Référence invalide vers une ressource liée',
      });
    }
  }

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      status: 'error',
      message: 'Corps JSON mal formé',
    });
  }

  if (env.NODE_ENV !== 'production') {
    console.error('❌ Erreur non gérée :', err);
  }

  return res.status(500).json({
    status: 'error',
    message: 'Erreur interne du serveur',
  });
}