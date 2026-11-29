import prisma from '../database/prisma.js';

export const vehicleRepository = {
  async findManyWithFilters({
    brand,
    category,
    maxPrice,
    minPrice,
    agencyId,
    available,
    sortBy,
    sortOrder,
    page,
    limit,
  }) {
    const where = {};

    if (brand) {
      where.brand = { contains: brand };
    }
    if (category) {
      where.category = category;
    }
    if (agencyId !== undefined) {
      where.agencyId = agencyId;
    }
    if (available !== undefined) {
      where.available = available;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.dailyPrice = {
        ...(minPrice !== undefined ? { gte: minPrice } : {}),
        ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
      };
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        include: {
          agency: {
            select: {
              id: true,
              name: true,
              city: true,
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      prisma.vehicle.count({ where }),
    ]);

    return { items, total };
  },

  findById(id) {
    return prisma.vehicle.findUnique({
      where: { id },
      include: {
        agency: true,
      },
    });
  },

  findByLicensePlate(licensePlate) {
    return prisma.vehicle.findUnique({
      where: { licensePlate },
    });
  },

  create(data) {
    return prisma.vehicle.create({
      data,
      include: {
        agency: true,
      },
    });
  },

  update(id, data) {
    return prisma.vehicle.update({
      where: { id },
      data,
      include: {
        agency: true,
      },
    });
  },

  countActiveReservations(vehicleId) {
    return prisma.reservation.count({
      where: {
        vehicleId,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });
  },

  countCompletedReservations(vehicleId) {
    return prisma.reservation.count({
      where: {
        vehicleId,
        status: 'COMPLETED',
      },
    });
  },

  deleteWithCancelledCleanup(id) {
    return prisma.$transaction(async (tx) => {
      await tx.reservation.deleteMany({
        where: { vehicleId: id, status: 'CANCELLED' },
      });

      return tx.vehicle.delete({
        where: { id },
      });
    });
  },
};