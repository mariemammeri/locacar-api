import { agencyService } from '../services/agency.service.js';

export const agencyController = {
  async list(_req, res, next) {
    try {
      const agencies = await agencyService.listAgencies();
      res.status(200).json({
        status: 'success',
        data: agencies,
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const agency = await agencyService.getAgencyById(req.params.id);
      res.status(200).json({
        status: 'success',
        data: agency,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const agency = await agencyService.createAgency(req.body);
      res.status(201).json({
        status: 'success',
        message: 'Agence créée avec succès',
        data: agency,
      });
    } catch (error) {
      next(error);
    }
  },

  async replace(req, res, next) {
    try {
      const agency = await agencyService.updateAgency(req.params.id, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Agence mise à jour avec succès',
        data: agency,
      });
    } catch (error) {
      next(error);
    }
  },

  async patch(req, res, next) {
    try {
      const agency = await agencyService.updateAgency(req.params.id, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Agence modifiée partiellement avec succès',
        data: agency,
      });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      await agencyService.deleteAgency(req.params.id);
      res.status(200).json({
        status: 'success',
        message: 'Agence supprimée avec succès',
      });
    } catch (error) {
      next(error);
    }
  },
};