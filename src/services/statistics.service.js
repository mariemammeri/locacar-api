import { statisticsRepository } from '../repositories/statistics.repository.js';

export const statisticsService = {
  async getGeneralStatistics() {
    return statisticsRepository.getGeneralStats();
  },

  async getReservationStatistics(year) {
    return statisticsRepository.getReservationStatsByYear(year);
  },
};