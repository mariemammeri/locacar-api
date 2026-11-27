import prisma from '../database/prisma.js';

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  customer: true,
};

export const userRepository = {
  findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  findSafeById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: safeUserSelect,
    });
  },

  createClientUser({ name, email, password, customerData }) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          password,
          role: 'CLIENT', // Toujours forcé à CLIENT (sécurité anti mass-assignment)
        },
        select: safeUserSelect,
      });

      if (customerData) {
        await tx.customer.create({
          data: {
            firstName: customerData.firstName,
            lastName: customerData.lastName,
            email,
            phone: customerData.phone,
            driverLicense: customerData.driverLicense,
            userId: user.id,
          },
        });

        return tx.user.findUnique({
          where: { id: user.id },
          select: safeUserSelect,
        });
      }

      return user;
    });
  },
};