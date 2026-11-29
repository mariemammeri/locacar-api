import { customerService } from '../services/customer.service.js';

export const customerController = {
  async list(req, res, next) {
    try {
      const customers = await customerService.listCustomers(req.user);
      res.status(200).json({
        status: 'success',
        data: customers,
      });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const customer = await customerService.getCustomerById(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        data: customer,
      });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const customer = await customerService.createCustomer(req.body, req.user);
      res.status(201).json({
        status: 'success',
        message: 'Profil client créé avec succès',
        data: customer,
      });
    } catch (error) {
      next(error);
    }
  },

  async replace(req, res, next) {
    try {
      const customer = await customerService.updateCustomer(req.params.id, req.body, req.user);
      res.status(200).json({
        status: 'success',
        message: 'Profil client mis à jour avec succès',
        data: customer,
      });
    } catch (error) {
      next(error);
    }
  },

  async patch(req, res, next) {
    try {
      const customer = await customerService.updateCustomer(req.params.id, req.body, req.user);
      res.status(200).json({
        status: 'success',
        message: 'Profil client modifié partiellement avec succès',
        data: customer,
      });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      await customerService.deleteCustomer(req.params.id);
      res.status(200).json({
        status: 'success',
        message: 'Profil client supprimé avec succès',
      });
    } catch (error) {
      next(error);
    }
  },
};