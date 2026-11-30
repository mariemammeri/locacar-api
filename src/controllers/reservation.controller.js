import { reservationService } from '../services/reservation.service.js';

export const reservationController = {
  async list(req, res, next) {
    try {
      const reservations = await reservationService.listReservations(req.query, req.user);
      res.status(200).json({
        status: 'success',
        data: reservations,
      });
    } catch (error) {
      next(error);
    }
  },

  async recent(req, res, next) {
    try {
      const reservations = await reservationService.listRecentReservations(
        req.query.limit,
        req.user
      );
      res.status(200).json({
        status: 'success',
        data: reservations,
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const reservation = await reservationService.getReservationById(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        data: reservation,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const reservation = await reservationService.createReservation(req.body, req.user);
      res.status(201).json({
        status: 'success',
        message: 'Réservation créée avec succès',
        data: reservation,
      });
    } catch (error) {
      next(error);
    }
  },

  async cancel(req, res, next) {
    try {
      const reservation = await reservationService.cancelReservation(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        message: 'Réservation annulée avec succès',
        data: reservation,
      });
    } catch (error) {
      next(error);
    }
  },

  async confirm(req, res, next) {
    try {
      const reservation = await reservationService.confirmReservation(req.params.id);
      res.status(200).json({
        status: 'success',
        message: 'Réservation confirmée avec succès',
        data: reservation,
      });
    } catch (error) {
      next(error);
    }
  },

  async complete(req, res, next) {
    try {
      const reservation = await reservationService.completeReservation(req.params.id);
      res.status(200).json({
        status: 'success',
        message: 'Réservation terminée avec succès',
        data: reservation,
      });
    } catch (error) {
      next(error);
    }
  },
};