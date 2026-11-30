import prisma from '../database/prisma.js';
import { AppError } from '../utils/AppError.js';

const reservationInclude = {
  customer: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      userId: true,
    },
  },
  vehicle: {
    include: {
      agency: {
        select: {
          id: true,
          name: true,
          city: true,
        },
      },
    },
  },
};

export const reservationRepository = {
  findMany(filters) {
    const where = {};
    if (filters.customerId !== undefined) where.customerId = filters.customerId;
    if (filters.vehicleId !== undefined) where.vehicleId = filters.vehicleId;
    if (filters.status !== undefined) where.status = filters.status;

    return prisma.reservation.findMany({
      where,
      include: reservationInclude,
      orderBy: { createdAt: 'desc' },
    });
  },

  findRecent({ limit, customerId }) {
    return prisma.reservation.findMany({
      where: customerId !== undefined ? { customerId } : undefined,
      include: reservationInclude,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  },

  findById(id) {
    return prisma.reservation.findUnique({
      where: { id },
      include: reservationInclude,
    });
  },

  /**
   * Création sécurisée contre les requêtes concurrentes :
   * Verrouille la ligne du véhicule (FOR UPDATE) dans une transaction Prisma
   * avant de vérifier les chevauchements et d'insérer la réservation.
   */
  createWithConcurrencyLock({ customerId, vehicleId, startDate, endDate }) {
    return prisma.$transaction(
      async (tx) => {
        const customer = await tx.customer.findUnique({
          where: { id: customerId },
        });
        if (!customer) {
          throw new AppError(404, 'Client introuvable');
        }

        // Verrouillage pessimiste de la ligne véhicule en MySQL
        const lockedVehicles = await tx.$queryRaw`
          SELECT id, available, dailyPrice
          FROM vehicles
          WHERE id = ${vehicleId}
          FOR UPDATE
        `;

        if (!lockedVehicles || lockedVehicles.length === 0) {
          throw new AppError(404, 'Véhicule introuvable');
        }

        const vehicle = lockedVehicles[0];
        if (!Boolean(vehicle.available)) {
          throw new AppError(409, "Ce véhicule n'est pas disponible à la location");
        }

        // Vérification de chevauchement avec les réservations actives (PENDING / CONFIRMED)
        const overlapping = await tx.reservation.findFirst({
          where: {
            vehicleId,
            status: { in: ['PENDING', 'CONFIRMED'] },
            startDate: { lt: endDate },
            endDate: { gt: startDate },
          },
          select: { id: true, startDate: true, endDate: true },
        });

        if (overlapping) {
          throw new AppError(
            409,
            'Conflit de réservation : le véhicule est déjà réservé sur cette période'
          );
        }

        // Calcul du prix total : nombre de jours × prix journalier
        const MS_PER_DAY = 1000 * 60 * 60 * 24;
        const numberOfDays = Math.ceil((endDate.getTime() - startDate.getTime()) / MS_PER_DAY);
        const totalPrice = Math.round(numberOfDays * Number(vehicle.dailyPrice) * 100) / 100;

        return tx.reservation.create({
          data: {
            customerId,
            vehicleId,
            startDate,
            endDate,
            totalPrice,
            status: 'PENDING',
          },
          include: reservationInclude,
        });
      },
      { timeout: 10000 }
    );
  },

  /**
   * Confirmation protégée par transaction et verrouillage du véhicule
   */
  confirmWithLock(reservationId) {
    return prisma.$transaction(
      async (tx) => {
        const reservation = await tx.reservation.findUnique({
          where: { id: reservationId },
        });

        if (!reservation) {
          throw new AppError(404, 'Réservation introuvable');
        }

        if (reservation.status !== 'PENDING') {
          throw new AppError(
            409,
            `Impossible de confirmer une réservation au statut ${reservation.status}`
          );
        }

        const lockedVehicles = await tx.$queryRaw`
          SELECT id, available
          FROM vehicles
          WHERE id = ${reservation.vehicleId}
          FOR UPDATE
        `;

        if (!lockedVehicles || lockedVehicles.length === 0) {
          throw new AppError(404, 'Véhicule introuvable');
        }

        if (!Boolean(lockedVehicles[0].available)) {
          throw new AppError(409, "Le véhicule n'est plus disponible");
        }

        const overlapping = await tx.reservation.findFirst({
          where: {
            id: { not: reservation.id },
            vehicleId: reservation.vehicleId,
            status: { in: ['PENDING', 'CONFIRMED'] },
            startDate: { lt: reservation.endDate },
            endDate: { gt: reservation.startDate },
          },
          select: { id: true },
        });

        if (overlapping) {
          throw new AppError(
            409,
            'Conflit : une autre réservation active chevauche cette période'
          );
        }

        return tx.reservation.update({
          where: { id: reservation.id },
          data: { status: 'CONFIRMED' },
          include: reservationInclude,
        });
      },
      { timeout: 10000 }
    );
  },

  updateStatus(id, status) {
    return prisma.reservation.update({
      where: { id },
      data: { status },
      include: reservationInclude,
    });
  },
};