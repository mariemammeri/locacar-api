import argon2 from 'argon2';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await argon2.hash('Admin123!');
  const agentPassword = await argon2.hash('Agent123!');

  await prisma.user.upsert({
    where: { email: 'admin@locacar.com' },
    update: {},
    create: {
      name: 'Administrateur Principal',
      email: 'admin@locacar.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'agent@locacar.com' },
    update: {},
    create: {
      name: 'Agent Agence',
      email: 'agent@locacar.com',
      password: agentPassword,
      role: 'AGENT',
    },
  });

  console.log('✅ Seed terminé : admin@locacar.com (Admin123!) et agent@locacar.com (Agent123!)');
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });