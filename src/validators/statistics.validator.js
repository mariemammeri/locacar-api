import { z } from 'zod';

export const reservationStatsQuerySchema = z.object({
  year: z.coerce
    .number()
    .int()
    .min(2000, 'Année invalide')
    .max(2100, 'Année invalide')
    .default(new Date().getFullYear()),
});