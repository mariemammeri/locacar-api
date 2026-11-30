import { statisticsService } from '../services/statistics.service.js';

export const statisticsController = {
  async general(_req, res, next) {
    try {
      const stats = await statisticsService.getGeneralStatistics();
      res.status(200).json({
        status: 'success',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },

  async reservations(req, res, next) {
    try {
      const stats = await statisticsService.getReservationStatistics(req.query.year);
      res.status(200).json({
        status: 'success',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },
};