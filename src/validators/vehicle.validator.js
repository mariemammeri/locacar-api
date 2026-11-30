import { z } from 'zod';

const currentYear = new Date().getFullYear();

export const vehicleIdParamSchema = z.object({
  id: z.coerce.number().int().positive("L'identifiant du véhicule doit être un entier positif"),
});

export const vehicleCategoryEnum = z.enum(['ECONOMY', 'COMPACT', 'SUV', 'LUXURY']);

export const listVehiclesQuerySchema = z.object({
  brand: z.string().trim().min(1).optional(),
  category: vehicleCategoryEnum.optional(),
  maxPrice: z.coerce.number().positive('maxPrice doit être strictement positif').optional(),
  minPrice: z.coerce.number().positive('minPrice doit être strictement positif').optional(),
  agencyId: z.coerce.number().int().positive().optional(),
  available: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  sortBy: z.enum(['dailyPrice', 'year', 'createdAt', 'brand', 'model']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const createVehicleBodySchema = z.object({
  brand: z.string().trim().min(2, 'La marque est requise'),
  model: z.string().trim().min(1, 'Le modèle est requis'),
  licensePlate: z
    .string()
    .trim()
    .min(3, "L'immatriculation est requise")
    .transform((val) => val.toUpperCase()),
  category: vehicleCategoryEnum,
  dailyPrice: z.coerce
    .number({ invalid_type_error: 'Le prix journalier doit être un nombre' })
    .positive('Le prix journalier doit être strictement positif'),
  year: z.coerce
    .number()
    .int()
    .min(1980, 'Année invalide')
    .max(currentYear + 1, 'Année invalide'),
  available: z.boolean().optional().default(true),
  agencyId: z.coerce.number().int().positive("L'identifiant de l'agence est invalide"),
});

export const replaceVehicleBodySchema = createVehicleBodySchema;

export const patchVehicleBodySchema = createVehicleBodySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Au moins un champ doit être fourni pour la modification',
  });
