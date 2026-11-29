import { z } from 'zod';

export const customerIdParamSchema = z.object({
  id: z.coerce.number().int().positive("L'identifiant du client doit être un entier positif"),
});

export const createCustomerBodySchema = z.object({
  firstName: z.string().trim().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  lastName: z.string().trim().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().trim().email('Adresse e-mail invalide').toLowerCase(),
  phone: z.string().trim().min(6, 'Le numéro de téléphone est invalide'),
  driverLicense: z.string().trim().min(3, 'Le numéro de permis de conduire est invalide'),
  userId: z.coerce.number().int().positive().optional(),
});

export const replaceCustomerBodySchema = z.object({
  firstName: z.string().trim().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  lastName: z.string().trim().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().trim().email('Adresse e-mail invalide').toLowerCase(),
  phone: z.string().trim().min(6, 'Le numéro de téléphone est invalide'),
  driverLicense: z.string().trim().min(3, 'Le numéro de permis de conduire est invalide'),
});

export const patchCustomerBodySchema = replaceCustomerBodySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Au moins un champ doit être fourni pour la modification',
  });