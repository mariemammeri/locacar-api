import prisma from '../database/prisma.js';

export const statisticsRepository = {
  async getGeneralStats() {
    const [
      totalVehicles,
      availableVehicles,
      totalCustomers,
      totalReservations,
      activeReservations,
    ] = await Promise.all([
      prisma.vehicle.count(),
      prisma.vehicle.count({ where: { available: true } }),
      prisma.customer.count(),
      prisma.reservation.count(),
      prisma.reservation.count({
        where: { status: { in: ['PENDING', 'CONFIRMED'] } },
      }),
    ]);

    return {
      totalVehicles,
      availableVehicles,
      totalCustomers,
      totalReservations,
      activeReservations,
    };
  },

  async getReservationStatsByYear(year) {
    const startOfYear = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
    const startOfNextYear = new Date(Date.UTC(year + 1, 0, 1, 0, 0, 0));

    const yearFilter = {
      startDate: {
        gte: startOfYear,
        lt: startOfNextYear,
      },
    };

    const [
      totalReservations,
      revenueAggregate,
      reservationsForDuration,
      groupedByVehicle,
    ] = await Promise.all([
      prisma.reservation.count({ where: yearFilter }),
      prisma.reservation.aggregate({
        where: { ...yearFilter, status: 'COMPLETED' },
        _sum: { totalPrice: true },
      }),
      prisma.reservation.findMany({
        where: { ...yearFilter, status: { not: 'CANCELLED' } },
        select: { startDate: true, endDate: true },
      }),
      prisma.reservation.groupBy({
        by: ['vehicleId'],
        where: yearFilter,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 1,
      }),
    ]);

    let mostReservedVehicle = null;
    if (groupedByVehicle.length > 0) {
      const top = groupedByVehicle[0];
      const vehicle = await prisma.vehicle.findUnique({
        where: { id: top.vehicleId },
        include: {
          agency: {
            select: {
              id: true,
              name: true,
              city: true,
            },
          },
        },
      });

      if (vehicle) {
        mostReservedVehicle = {
          ...vehicle,
          reservationCount: top._count.id,
        };
      }
    }

    const MS_PER_DAY = 1000 * 60 * 60 * 24;
    let averageDurationDays = 0;
    if (reservationsForDuration.length > 0) {
      const totalDays = reservationsForDuration.reduce((sum, item) => {
        const days = Math.ceil((item.endDate.getTime() - item.startDate.getTime()) / MS_PER_DAY);
        return sum + days;
      }, 0);
      averageDurationDays =
        Math.round((totalDays / reservationsForDuration.length) * 100) / 100;
    }

    return {
      year,
      totalReservations,
      completedRevenue: Math.round((revenueAggregate._sum.totalPrice || 0) * 100) / 100,
      averageDurationDays,
      mostReservedVehicle,
    };
  },
};