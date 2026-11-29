import prisma from '../database/prisma.js';

export const agencyRepository = {
  findAll() {
    return prisma.agency.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { vehicles: true },
        },
      },
    });
  },

  findById(id) {
    return prisma.agency.findUnique({
      where: { id },
      include: {
        vehicles: true,
        _count: {
          select: { vehicles: true },
        },
      },
    });
  },

  create(data) {
    return prisma.agency.create({ data });
  },

  update(id, data) {
    return prisma.agency.update({
      where: { id },
      data,
    });
  },

  countVehicles(agencyId) {
    return prisma.vehicle.count({
      where: { agencyId },
    });
  },

  delete(id) {
    return prisma.agency.delete({
      where: { id },
    });
  },
};