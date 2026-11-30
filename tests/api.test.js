import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import prisma from '../src/database/prisma.js';
import { hashPassword } from '../src/utils/password.js';

describe('LocaCar API - Suite complète de tests automatisés', () => {
  let adminToken = '';
  let agentToken = '';
  let clientToken = '';
  let client2Token = '';

  let client1CustomerId = 0;
  let client2CustomerId = 0;
  let clientLoginCookies = [];

  let agencyId = 0;
  let vehicleId = 0;
  let reservationId = 0;
  let reservationForConfirmId = 0;

  beforeAll(async () => {
    // Nettoyage ordonné (respect des contraintes de clés étrangères)
    await prisma.reservation.deleteMany();
    await prisma.vehicle.deleteMany();
    await prisma.agency.deleteMany();
    await prisma.customer.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.user.deleteMany();

    // Création des comptes ADMIN et AGENT de référence
    const adminPassword = await hashPassword('Admin123!');
    const agentPassword = await hashPassword('Agent123!');

    await prisma.user.createMany({
      data: [
        {
          name: 'Administrateur Principal',
          email: 'admin@locacar.com',
          password: adminPassword,
          role: 'ADMIN',
        },
        {
          name: 'Agent Agence',
          email: 'agent@locacar.com',
          password: agentPassword,
          role: 'AGENT',
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // =========================================================================
  // 1. Disponibilité de l'API & Documentation Swagger
  // =========================================================================
  describe('Disponibilité de l’API et Swagger', () => {
    it('GET /api/health -> 200 OK', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });

    it('GET /api-docs/ -> 200 Swagger UI accessible', async () => {
      const res = await request(app).get('/api-docs/');
      expect(res.status).toBe(200);
      expect(res.text).toContain('Swagger');
    });
  });

  // =========================================================================
  // 2. Authentification, Anti Mass-Assignment & Sessions (Scénarios 1, 2, 3)
  // =========================================================================
  describe('Authentification et sécurité des rôles', () => {
    it("Scénario 1 : Inscription d'un client avec des données valides -> 201", async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Sami Ben Ali',
        email: 'sami@test.com',
        password: 'Password123!',
        phone: '+21655112233',
        driverLicense: 'TN-100001',
      });

      expect(res.status).toBe(201);
      expect(res.body.data.role).toBe('CLIENT');
      expect(res.body.data.password).toBeUndefined();
      client1CustomerId = res.body.data.customer.id;
    });

    it('Scénario 2 : Inscription avec role: "ADMIN" dans le body -> le rôle reste CLIENT', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Amira Trabelsi',
        email: 'amira@test.com',
        password: 'Password123!',
        role: 'ADMIN',
        phone: '+21622334455',
        driverLicense: 'TN-200002',
      });

      expect(res.status).toBe(201);
      expect(res.body.data.role).toBe('CLIENT');
      expect(res.body.data.password).toBeUndefined();
      client2CustomerId = res.body.data.customer.id;
    });

    it('Scénario 3 : Connexion avec des identifiants valides -> 200 + cookie + Access Token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'sami@test.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.headers['set-cookie']).toBeDefined();
      expect(res.headers['set-cookie'][0]).toContain('refreshToken=');

      clientToken = res.body.data.accessToken;
      clientLoginCookies = res.headers['set-cookie'];

      // Connexions ADMIN, AGENT et CLIENT 2 pour la suite des tests
      const adminRes = await request(app).post('/api/auth/login').send({
        email: 'admin@locacar.com',
        password: 'Admin123!',
      });
      adminToken = adminRes.body.data.accessToken;

      const agentRes = await request(app).post('/api/auth/login').send({
        email: 'agent@locacar.com',
        password: 'Agent123!',
      });
      agentToken = agentRes.body.data.accessToken;

      const client2Res = await request(app).post('/api/auth/login').send({
        email: 'amira@test.com',
        password: 'Password123!',
      });
      client2Token = client2Res.body.data.accessToken;
    });

    it("Bonus : Renouvellement du token via /api/auth/refresh et lecture de /api/auth/me", async () => {
      const refreshRes = await request(app)
        .post('/api/auth/refresh')
        .set('Cookie', clientLoginCookies);

      expect(refreshRes.status).toBe(200);
      expect(refreshRes.body.data.accessToken).toBeDefined();
      clientToken = refreshRes.body.data.accessToken;
      clientLoginCookies = refreshRes.headers['set-cookie'];

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${clientToken}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.data.email).toBe('sami@test.com');
      expect(meRes.body.data.password).toBeUndefined();
    });
  });

  // =========================================================================
  // 3. Agences & Véhicules (Scénarios 5, 6, 7, 8, 9)
  // =========================================================================
  describe('Agences et Véhicules', () => {
    it("Création d'une agence par ADMIN -> 201", async () => {
      const res = await request(app)
        .post('/api/agencies')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'LocaCar Tunis Centre',
          address: '15 Avenue Habib Bourguiba',
          city: 'Tunis',
          phone: '+21671000111',
          email: 'tunis@locacar.com',
        });

      expect(res.status).toBe(201);
      agencyId = res.body.data.id;
    });

    it('Scénario 5 : Consultation des véhicules sans token -> 401', async () => {
      const res = await request(app).get('/api/vehicles');
      expect(res.status).toBe(401);
    });

    it('Scénario 7 : Création d’un véhicule avec un compte CLIENT -> 403', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          brand: 'Peugeot',
          model: '208',
          licensePlate: '200 TU 1111',
          category: 'ECONOMY',
          dailyPrice: 60,
          year: 2023,
          agencyId,
        });

      expect(res.status).toBe(403);
    });

    it('Scénario 8 : Création d’un véhicule par ADMIN avec un prix invalide -> 400', async () => {
      const res = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          brand: 'Toyota',
          model: 'Yaris',
          licensePlate: '201 TU 2222',
          category: 'ECONOMY',
          dailyPrice: -50,
          year: 2024,
          agencyId,
        });

      expect(res.status).toBe(400);
    });

    it('Scénario 9 : Création de deux véhicules avec la même immatriculation -> seconde refusée (409)', async () => {
      const first = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          brand: 'Toyota',
          model: 'RAV4',
          licensePlate: '198 TU 4521',
          category: 'SUV',
          dailyPrice: 120,
          year: 2024,
          agencyId,
        });

      expect(first.status).toBe(201);
      vehicleId = first.body.data.id;

      const second = await request(app)
        .post('/api/vehicles')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          brand: 'Toyota',
          model: 'Corolla',
          licensePlate: '198 TU 4521',
          category: 'COMPACT',
          dailyPrice: 90,
          year: 2024,
          agencyId,
        });

      expect(second.status).toBe(409);
    });

    it('Scénario 6 : Consultation des véhicules avec un token CLIENT -> 200', async () => {
      const res = await request(app)
        .get('/api/vehicles?brand=Toyota&category=SUV&maxPrice=150&page=1&limit=10')
        .set('Authorization', `Bearer ${clientToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      });
    });
  });

  // =========================================================================
  // 4. Contrôle d'accès Clients (Scénario 16)
  // =========================================================================
  describe('Clients et isolation des profils', () => {
    it("Scénario 16 : Consultation du profil d'un autre client par un CLIENT -> 403", async () => {
      const res = await request(app)
        .get(`/api/customers/${client2CustomerId}`)
        .set('Authorization', `Bearer ${clientToken}`);

      expect(res.status).toBe(403);
    });

    it('Consultation de son propre profil par un CLIENT -> 200', async () => {
      const res = await request(app)
        .get(`/api/customers/${client1CustomerId}`)
        .set('Authorization', `Bearer ${clientToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('sami@test.com');
    });
  });

  // =========================================================================
  // 5. Réservations, chevauchement & annulation (Scénarios 10, 11, 12, 13, 14, 15, 18)
  // =========================================================================
  describe('Réservations, chevauchement et transactions', () => {
    it("Scénario 10 : Création d'une réservation pour un véhicule inexistant -> 404", async () => {
      const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          vehicleId: 999999,
          startDate: '2026-12-10',
          endDate: '2026-12-15',
        });

      expect(res.status).toBe(404);
    });

    it("Scénario 11 : Création d'une réservation avec date de fin antérieure à la date de début -> 400", async () => {
      const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          vehicleId,
          startDate: '2026-12-15',
          endDate: '2026-12-10',
        });

      expect(res.status).toBe(400);
    });

    it("Scénario 13 : Création d'une réservation valide -> 201 (statut PENDING, prix calculé)", async () => {
      const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({
          vehicleId,
          startDate: '2026-12-10',
          endDate: '2026-12-15',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.status).toBe('PENDING');
      expect(res.body.data.totalPrice).toBe(600); // 5 jours × 120
      reservationId = res.body.data.id;
    });

    it("Scénario 12 : Création d'une réservation avec une période déjà réservée -> 409", async () => {
      const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${client2Token}`)
        .send({
          vehicleId,
          startDate: '2026-12-12',
          endDate: '2026-12-14',
        });

      expect(res.status).toBe(409);
    });

    it('Bonus : Intervalle semi-ouvert (fin le 15, début le 15) -> autorisé (201)', async () => {
      const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${client2Token}`)
        .send({
          vehicleId,
          startDate: '2026-12-15',
          endDate: '2026-12-18',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.totalPrice).toBe(360); // 3 jours × 120
      reservationForConfirmId = res.body.data.id;
    });

    it("Scénario 14 : Annulation d'une réservation autorisée -> 200", async () => {
      const res = await request(app)
        .patch(`/api/reservations/${reservationId}/cancel`)
        .set('Authorization', `Bearer ${clientToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('CANCELLED');
    });

    it("Scénario 15 : Réservation d'un véhicule sur une période libérée après annulation -> autorisée (201)", async () => {
      const res = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${client2Token}`)
        .send({
          vehicleId,
          startDate: '2026-12-12',
          endDate: '2026-12-14',
        });

      expect(res.status).toBe(201);
    });

    it('Bonus : AGENT confirme puis termine une réservation', async () => {
      const confirmRes = await request(app)
        .patch(`/api/reservations/${reservationForConfirmId}/confirm`)
        .set('Authorization', `Bearer ${agentToken}`);
      expect(confirmRes.status).toBe(200);
      expect(confirmRes.body.data.status).toBe('CONFIRMED');

      const completeRes = await request(app)
        .patch(`/api/reservations/${reservationForConfirmId}/complete`)
        .set('Authorization', `Bearer ${agentToken}`);
      expect(completeRes.status).toBe(200);
      expect(completeRes.body.data.status).toBe('COMPLETED');
    });

    it('Scénario 18 : Consultation des réservations récentes avec limit=5 -> max 5 résultats triés par date décroissante', async () => {
      // Créons quelques réservations espacées sans conflit pour dépasser ou tester la limite
      await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ vehicleId, startDate: '2026-11-01', endDate: '2026-11-02' });
      await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ vehicleId, startDate: '2026-11-03', endDate: '2026-11-04' });
      await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${clientToken}`)
        .send({ vehicleId, startDate: '2026-11-05', endDate: '2026-11-06' });

      const res = await request(app)
        .get('/api/reservations/recent?limit=5')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(5);

      const dates = res.body.data.map((r) => new Date(r.createdAt).getTime());
      for (let i = 1; i < dates.length; i += 1) {
        expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
      }
    });
  });

  // =========================================================================
  // 6. Statistiques & Déconnexion & Rate Limiter (Scénarios 17 et 4)
  // =========================================================================
  describe('Statistiques, Déconnexion et Rate Limiter', () => {
    it('Bonus : Statistiques accessibles pour ADMIN (200) et interdites pour CLIENT (403)', async () => {
      const forbiddenRes = await request(app)
        .get('/api/statistics/general')
        .set('Authorization', `Bearer ${clientToken}`);
      expect(forbiddenRes.status).toBe(403);

      const generalRes = await request(app)
        .get('/api/statistics/general')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(generalRes.status).toBe(200);
      expect(generalRes.body.data.totalVehicles).toBe(1);

      const yearlyRes = await request(app)
        .get('/api/statistics/reservations?year=2026')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(yearlyRes.status).toBe(200);
      expect(yearlyRes.body.data.completedRevenue).toBe(360);
    });

    it('Scénario 17 : Déconnexion de la session courante -> 204 + cookie supprimé', async () => {
      const res = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', clientLoginCookies);

      expect(res.status).toBe(204);
      expect(res.headers['set-cookie']).toBeDefined();
      expect(res.headers['set-cookie'][0]).toContain('refreshToken=;');
    });

    it('Scénario 4 : Connexion répétée avec un mauvais mot de passe -> la 6e tentative retourne 429', async () => {
      for (let attempt = 1; attempt <= 5; attempt += 1) {
        const res = await request(app).post('/api/auth/login').send({
          email: 'sami@test.com',
          password: 'MauvaisMotDePasse!',
        });
        expect(res.status).toBe(401);
      }

      const sixthAttempt = await request(app).post('/api/auth/login').send({
        email: 'sami@test.com',
        password: 'MauvaisMotDePasse!',
      });
      expect(sixthAttempt.status).toBe(429);
    });
  });
});