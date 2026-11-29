import { customerRepository } from '../repositories/customer.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { AppError } from '../utils/AppError.js';

export const customerService = {
  async listCustomers(currentUser) {
    if (currentUser.role === 'CLIENT') {
      return customerRepository.findAllByUserId(currentUser.id);
    }
    return customerRepository.findAll();
  },

  async getCustomerById(id, currentUser) {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw new AppError(404, 'Profil client introuvable');
    }

    if (currentUser.role === 'CLIENT' && customer.userId !== currentUser.id) {
      throw new AppError(403, 'Accès refusé : vous ne pouvez consulter que votre propre profil');
    }

    return customer;
  },

  async createCustomer(data, currentUser) {
    // Un CLIENT ne peut créer un profil que pour son propre compte utilisateur
    const targetUserId =
      currentUser.role === 'ADMIN' && data.userId ? data.userId : currentUser.id;

    if (currentUser.role === 'CLIENT' && data.userId && data.userId !== currentUser.id) {
      throw new AppError(
        403,
        'Accès refusé : vous ne pouvez pas créer un profil pour un autre utilisateur'
      );
    }

    const user = await userRepository.findSafeById(targetUserId);
    if (!user) {
      throw new AppError(404, 'Compte utilisateur associé introuvable');
    }

    const existingForUser = await customerRepository.findByUserId(targetUserId);
    if (existingForUser) {
      throw new AppError(409, 'Cet utilisateur possède déjà un profil client');
    }

    const existingEmail = await customerRepository.findByEmail(data.email);
    if (existingEmail) {
      throw new AppError(409, 'Un profil client avec cette adresse e-mail existe déjà');
    }

    const existingLicense = await customerRepository.findByDriverLicense(data.driverLicense);
    if (existingLicense) {
      throw new AppError(409, 'Un profil client avec ce numéro de permis existe déjà');
    }

    return customerRepository.create({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      driverLicense: data.driverLicense,
      userId: targetUserId,
    });
  },

  async updateCustomer(id, data, currentUser) {
    const existing = await customerRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Profil client introuvable');
    }

    if (currentUser.role === 'CLIENT' && existing.userId !== currentUser.id) {
      throw new AppError(403, 'Accès refusé : vous ne pouvez modifier que votre propre profil');
    }

    if (data.email && data.email !== existing.email) {
      const duplicateEmail = await customerRepository.findByEmail(data.email);
      if (duplicateEmail) {
        throw new AppError(409, 'Un profil client avec cette adresse e-mail existe déjà');
      }
    }

    if (data.driverLicense && data.driverLicense !== existing.driverLicense) {
      const duplicateLicense = await customerRepository.findByDriverLicense(data.driverLicense);
      if (duplicateLicense) {
        throw new AppError(409, 'Un profil client avec ce numéro de permis existe déjà');
      }
    }

    return customerRepository.update(id, data);
  },

  async deleteCustomer(id) {
    const existing = await customerRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Profil client introuvable');
    }

    const activeCount = await customerRepository.countActiveReservations(id);
    if (activeCount > 0) {
      throw new AppError(
        409,
        'Impossible de supprimer ce profil client car il possède des réservations actives'
      );
    }

    const completedCount = await customerRepository.countCompletedReservations(id);
    if (completedCount > 0) {
      throw new AppError(
        409,
        'Impossible de supprimer un profil client ayant des locations terminées'
      );
    }

    return customerRepository.deleteWithCancelledCleanup(id);
  },
};