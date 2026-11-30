import { z } from 'zod';

export const reservationIdParamSchema = z.object({
  id: z.coerce.number().int().positive("L'identifiant de la réservation doit être un entier positif"),
});

export const listReservationsQuerySchema = z.object({
  customerId: z.coerce.number().int().positive().optional(),
  vehicleId: z.coerce.number().int().positive().optional(),
  status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
});

export const recentReservationsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(5),
});

export const createReservationBodySchema = z
  .object({
    vehicleId: z.coerce.number().int().positive("L'identifiant du véhicule est invalide"),
    customerId: z.coerce.number().int().positive().optional(),
    startDate: z.coerce.date({ invalid_type_error: 'Date de début invalide' }),
    endDate: z.coerce.date({ invalid_type_error: 'Date de fin invalide' }),
  })
  .refine((data) => data.startDate < data.endDate, {
    message: 'La date de début doit être strictement antérieure à la date de fin',
    path: ['endDate'],
  });