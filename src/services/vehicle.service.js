import { agencyRepository } from '../repositories/agency.repository.js';
import { vehicleRepository } from '../repositories/vehicle.repository.js';
import { AppError } from '../utils/AppError.js';

export const vehicleService = {
  async listVehicles(filters) {
    const { items, total } = await vehicleRepository.findManyWithFilters(filters);

    return {
      data: items,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit) || 1,
      },
    };
  },

  async getVehicleById(id) {
    const vehicle = await vehicleRepository.findById(id);
    if (!vehicle) {
      throw new AppError(404, 'Véhicule introuvable');
    }
    return vehicle;
  },

  async createVehicle(data) {
    const agency = await agencyRepository.findById(data.agencyId);
    if (!agency) {
      throw new AppError(404, 'Agence propriétaire introuvable');
    }

    const existingPlate = await vehicleRepository.findByLicensePlate(data.licensePlate);
    if (existingPlate) {
      throw new AppError(409, 'Un véhicule avec cette immatriculation existe déjà');
    }

    return vehicleRepository.create(data);
  },

  async updateVehicle(id, data) {
    const existing = await vehicleRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Véhicule introuvable');
    }

    if (data.agencyId !== undefined) {
      const agency = await agencyRepository.findById(data.agencyId);
      if (!agency) {
        throw new AppError(404, 'Agence propriétaire introuvable');
      }
    }

    if (data.licensePlate && data.licensePlate !== existing.licensePlate) {
      const duplicate = await vehicleRepository.findByLicensePlate(data.licensePlate);
      if (duplicate) {
        throw new AppError(409, 'Un véhicule avec cette immatriculation existe déjà');
      }
    }

    return vehicleRepository.update(id, data);
  },

  async deleteVehicle(id) {
    const existing = await vehicleRepository.findById(id);
    if (!existing) {
      throw new AppError(404, 'Véhicule introuvable');
    }

    const activeCount = await vehicleRepository.countActiveReservations(id);
    if (activeCount > 0) {
      throw new AppError(
        409,
        "Impossible de supprimer ce véhicule car il fait l'objet d'une réservation active"
      );
    }

    const completedCount = await vehicleRepository.countCompletedReservations(id);
    if (completedCount > 0) {
      throw new AppError(
        409,
        'Impossible de supprimer un véhicule ayant un historique de locations terminées'
      );
    }

    return vehicleRepository.deleteWithCancelledCleanup(id);
  },
};