import { z } from 'zod';

export const registerBodySchema = z
  .object({
    name: z.string().trim().min(2, 'Le nom doit contenir au moins 2 caractères').optional(),
    firstName: z.string().trim().min(2, 'Le prénom doit contenir au moins 2 caractères').optional(),
    lastName: z.string().trim().min(2, 'Le nom doit contenir au moins 2 caractères').optional(),
    email: z.string().trim().email('Adresse e-mail invalide').toLowerCase(),
    password: z
      .string()
      .min(6, 'Le mot de passe doit contenir au moins 6 caractères')
      .max(100, 'Le mot de passe est trop long'),
    phone: z.string().trim().min(6, 'Numéro de téléphone invalide').optional(),
    driverLicense: z.string().trim().min(3, 'Numéro de permis invalide').optional(),
  })
  .refine((data) => Boolean(data.name || (data.firstName && data.lastName)), {
    message: 'Vous devez fournir "name" ou bien "firstName" et "lastName"',
    path: ['name'],
  });

export const loginBodySchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide').toLowerCase(),
  password: z.string().min(1, 'Le mot de passe est requis'),
});