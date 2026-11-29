import { vehicleService } from '../services/vehicle.service.js';

export const vehicleController = {
  async list(req, res, next) {
    try {
      const result = await vehicleService.listVehicles(req.query);
      res.status(200).json({
        status: 'success',
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const vehicle = await vehicleService.getVehicleById(req.params.id);
      res.status(200).json({
        status: 'success',
        data: vehicle,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const vehicle = await vehicleService.createVehicle(req.body);
      res.status(201).json({
        status: 'success',
        message: 'Véhicule créé avec succès',
        data: vehicle,
      });
    } catch (error) {
      next(error);
    }
  },

  async replace(req, res, next) {
    try {
      const vehicle = await vehicleService.updateVehicle(req.params.id, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Véhicule mis à jour avec succès',
        data: vehicle,
      });
    } catch (error) {
      next(error);
    }
  },

  async patch(req, res, next) {
    try {
      const vehicle = await vehicleService.updateVehicle(req.params.id, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Véhicule modifié partiellement avec succès',
        data: vehicle,
      });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      await vehicleService.deleteVehicle(req.params.id);
      res.status(200).json({
        status: 'success',
        message: 'Véhicule supprimé avec succès',
      });
    } catch (error) {
      next(error);
    }
  },
};