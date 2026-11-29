import prisma from '../database/prisma.js';

const customerInclude = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
};

export const customerRepository = {
  findAll() {
    return prisma.customer.findMany({
      include: customerInclude,
      orderBy: { createdAt: 'desc' },
    });
  },

  findAllByUserId(userId) {
    return prisma.customer.findMany({
      where: { userId },
      include: customerInclude,
    });
  },

  findById(id) {
    return prisma.customer.findUnique({
      where: { id },
      include: customerInclude,
    });
  },

  findByUserId(userId) {
    return prisma.customer.findUnique({
      where: { userId },
      include: customerInclude,
    });
  },

  findByEmail(email) {
    return prisma.customer.findUnique({
      where: { email },
    });
  },

  findByDriverLicense(driverLicense) {
    return prisma.customer.findUnique({
      where: { driverLicense },
    });
  },

  create(data) {
    return prisma.customer.create({
      data,
      include: customerInclude,
    });
  },

  update(id, data) {
    return prisma.customer.update({
      where: { id },
      data,
      include: customerInclude,
    });
  },

  countActiveReservations(customerId) {
    return prisma.reservation.count({
      where: {
        customerId,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
    });
  },

  countCompletedReservations(customerId) {
    return prisma.reservation.count({
      where: {
        customerId,
        status: 'COMPLETED',
      },
    });
  },

  deleteWithCancelledCleanup(id) {
    return prisma.$transaction(async (tx) => {
      await tx.reservation.deleteMany({
        where: { customerId: id, status: 'CANCELLED' },
      });

      return tx.customer.delete({
        where: { id },
      });
    });
  },
};