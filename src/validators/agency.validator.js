import { z } from 'zod';

export const agencyIdParamSchema = z.object({
  id: z.coerce.number().int().positive("L'identifiant de l'agence doit être un entier positif"),
});

export const createAgencyBodySchema = z.object({
  name: z.string().trim().min(2, "Le nom de l'agence doit contenir au moins 2 caractères"),
  address: z.string().trim().min(3, "L'adresse est requise"),
  city: z.string().trim().min(2, 'La ville est requise'),
  phone: z.string().trim().min(6, 'Le numéro de téléphone est invalide'),
  email: z.string().trim().email("L'adresse e-mail de contact est invalide").toLowerCase(),
});

export const replaceAgencyBodySchema = createAgencyBodySchema;

export const patchAgencyBodySchema = createAgencyBodySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Au moins un champ doit être fourni pour la modification',
  });