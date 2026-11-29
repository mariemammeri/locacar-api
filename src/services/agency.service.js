import { agencyRepository } from '../repositories/agency.repository.js';
import { AppError } from '../utils/AppError.js';

export const agencyService = {
  async listAgencies() {
    return agencyRepository.findAll();
  },

  async getAgencyById(id) {
    const agency = await agencyRepository.findById(id);
    if (!agency) {
      throw new AppError(404, 'Agence introuvable');
    }
    return agency;
  },

  async createAgency(data) {
    return agencyRepository.create(data);
  },

  async updateAgency(id, data) {
    const existing = await agencyRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Agence introuvable');
    }
    return agencyRepository.update(id, data);
  },

  async deleteAgency(id) {
    const existing = await agencyRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Agence introuvable');
    }

    const vehicleCount = await agencyRepository.countVehicles(id);
    if (vehicleCount > 0) {
      throw new AppError(
        409,
        'Impossible de supprimer cette agence car elle possède encore des véhicules associés'
      );
    }

    return agencyRepository.delete(id);
  },
};