import app from './app.js';
import { env } from './config/env.js';
import prisma from './database/prisma.js';

const server = app.listen(env.PORT, () => {
  console.log(`🚀 Serveur LocaCar démarré sur http://localhost:${env.PORT}`);
});

async function shutdown(signal) {
  console.log(`\n${signal} reçu. Fermeture propre du serveur...`);
  server.close(async () => {
    await prisma.$disconnect();
    console.log('✅ Connexion Prisma fermée.');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));