import { customerRepository } from '../repositories/customer.repository.js';
import { reservationRepository } from '../repositories/reservation.repository.js';
import { AppError } from '../utils/AppError.js';

export const reservationService = {
  async listReservations(filters, currentUser) {
    const queryFilters = { ...filters };

    if (currentUser.role === 'CLIENT') {
      const ownCustomer = await customerRepository.findByUserId(currentUser.id);
      if (!ownCustomer) {
        return [];
      }

      if (queryFilters.customerId !== undefined && queryFilters.customerId !== ownCustomer.id) {
        throw new AppError(
          403,
          'Accès refusé : vous ne pouvez consulter que vos propres réservations'
        );
      }

      queryFilters.customerId = ownCustomer.id;
    }

    return reservationRepository.findMany(queryFilters);
  },

  async listRecentReservations(limit, currentUser) {
    let customerId;

    if (currentUser.role === 'CLIENT') {
      const ownCustomer = await customerRepository.findByUserId(currentUser.id);
      if (!ownCustomer) {
        return [];
      }
      customerId = ownCustomer.id;
    }

    return reservationRepository.findRecent({ limit, customerId });
  },

  async getReservationById(id, currentUser) {
    const reservation = await reservationRepository.findById(id);
    if (!reservation) {
      throw new AppError(404, 'Réservation introuvable');
    }

    if (currentUser.role === 'CLIENT' && reservation.customer.userId !== currentUser.id) {
      throw new AppError(
        403,
        'Accès refusé : vous ne pouvez consulter que vos propres réservations'
      );
    }

    return reservation;
  },

  async createReservation(data, currentUser) {
    let targetCustomerId = data.customerId;

    if (currentUser.role === 'CLIENT') {
      const ownCustomer = await customerRepository.findByUserId(currentUser.id);
      if (!ownCustomer) {
        throw new AppError(
          400,
          'Vous devez créer votre profil client (/api/customers) avant de réserver un véhicule'
        );
      }

      // Ne jamais faire confiance aveuglément à un customerId envoyé par le client
      if (data.customerId !== undefined && data.customerId !== ownCustomer.id) {
        throw new AppError(
          403,
          'Accès refusé : vous ne pouvez pas effectuer une réservation pour un autre client'
        );
      }

      targetCustomerId = ownCustomer.id;
    } else if (!targetCustomerId) {
      throw new AppError(400, "L'identifiant du client (customerId) est requis");
    }

    return reservationRepository.createWithConcurrencyLock({
      customerId: targetCustomerId,
      vehicleId: data.vehicleId,
      startDate: data.startDate,
      endDate: data.endDate,
    });
  },

  async cancelReservation(id, currentUser) {
    const reservation = await reservationRepository.findById(id);
    if (!reservation) {
      throw new AppError(404, 'Réservation introuvable');
    }

    if (currentUser.role === 'CLIENT' && reservation.customer.userId !== currentUser.id) {
      throw new AppError(
        403,
        'Accès refusé : vous ne pouvez annuler que vos propres réservations'
      );
    }

    if (!['PENDING', 'CONFIRMED'].includes(reservation.status)) {
      throw new AppError(
        409,
        `Impossible d'annuler une réservation ayant le statut ${reservation.status}`
      );
    }

    return reservationRepository.updateStatus(id, 'CANCELLED');
  },

  async confirmReservation(id) {
    return reservationRepository.confirmWithLock(id);
  },

  async completeReservation(id) {
    const reservation = await reservationRepository.findById(id);
    if (!reservation) {
      throw new AppError(404, 'Réservation introuvable');
    }

    if (reservation.status !== 'CONFIRMED') {
      throw new AppError(
        409,
        `Seule une réservation confirmée peut être terminée (statut actuel : ${reservation.status})`
      );
    }

    return reservationRepository.updateStatus(id, 'COMPLETED');
  },
};