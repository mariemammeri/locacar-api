export const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'LocaCar API',
    version: '1.0.0',
    description:
      "API REST de gestion d'une agence de location de véhicules (agences, véhicules, clients, réservations, authentification JWT et statistiques).",
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Serveur local de développement',
    },
  ],
  tags: [
    { name: 'Health', description: "Disponibilité de l'API" },
    { name: 'Auth', description: 'Authentification et gestion des sessions JWT' },
    { name: 'Agencies', description: 'Gestion des agences de location' },
    { name: 'Vehicles', description: 'Gestion du parc de véhicules' },
    { name: 'Customers', description: 'Gestion des profils clients' },
    { name: 'Reservations', description: 'Réservations, chevauchements et transactions' },
    { name: 'Statistics', description: 'Statistiques globales et annuelles (ADMIN)' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: "Entrez votre Access Token JWT obtenu via /api/auth/login (sans écrire 'Bearer ').",
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          message: { type: 'string', example: 'Message explicatif' },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          name: { type: 'string', example: 'Sami Ben Ali' },
          firstName: { type: 'string', example: 'Sami' },
          lastName: { type: 'string', example: 'Ben Ali' },
          email: { type: 'string', format: 'email', example: 'sami@test.com' },
          password: { type: 'string', minLength: 6, example: 'Password123!' },
          phone: { type: 'string', example: '+21655112233' },
          driverLicense: { type: 'string', example: 'TN-998877' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'admin@locacar.com' },
          password: { type: 'string', example: 'Admin123!' },
        },
      },
      AgencyRequest: {
        type: 'object',
        required: ['name', 'address', 'city', 'phone', 'email'],
        properties: {
          name: { type: 'string', example: 'LocaCar Tunis Centre' },
          address: { type: 'string', example: '15 Avenue Habib Bourguiba' },
          city: { type: 'string', example: 'Tunis' },
          phone: { type: 'string', example: '+21671000111' },
          email: { type: 'string', format: 'email', example: 'tunis@locacar.com' },
        },
      },
      VehicleRequest: {
        type: 'object',
        required: ['brand', 'model', 'licensePlate', 'category', 'dailyPrice', 'year', 'agencyId'],
        properties: {
          brand: { type: 'string', example: 'Toyota' },
          model: { type: 'string', example: 'RAV4' },
          licensePlate: { type: 'string', example: '198 TU 4521' },
          category: { type: 'string', enum: ['ECONOMY', 'COMPACT', 'SUV', 'LUXURY'] },
          dailyPrice: { type: 'number', example: 120 },
          year: { type: 'integer', example: 2024 },
          available: { type: 'boolean', example: true },
          agencyId: { type: 'integer', example: 1 },
        },
      },
      CustomerRequest: {
        type: 'object',
        required: ['firstName', 'lastName', 'email', 'phone', 'driverLicense'],
        properties: {
          firstName: { type: 'string', example: 'Sami' },
          lastName: { type: 'string', example: 'Ben Ali' },
          email: { type: 'string', format: 'email', example: 'sami@test.com' },
          phone: { type: 'string', example: '+21655112233' },
          driverLicense: { type: 'string', example: 'TN-998877' },
          userId: { type: 'integer', description: 'Optionnel (ADMIN uniquement)' },
        },
      },
      ReservationRequest: {
        type: 'object',
        required: ['vehicleId', 'startDate', 'endDate'],
        properties: {
          vehicleId: { type: 'integer', example: 1 },
          customerId: { type: 'integer', description: 'Requis pour ADMIN/AGENT ; vérifié pour CLIENT' },
          startDate: { type: 'string', format: 'date', example: '2026-12-10' },
          endDate: { type: 'string', format: 'date', example: '2026-12-15' },
        },
      },
    },
  },
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: "Vérifier l'état de l'API",
        responses: {
          200: { description: 'API opérationnelle' },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: "Inscription publique d'un client (rôle forcé à CLIENT)",
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } },
          },
        },
        responses: {
          201: { description: 'Client inscrit avec succès' },
          400: { description: 'Données invalides', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          409: { description: 'E-mail ou permis déjà utilisé' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Connexion (Access Token 15m + Cookie Refresh Token HttpOnly)',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } },
          },
        },
        responses: {
          200: { description: 'Connexion réussie' },
          400: { description: 'Données invalides' },
          401: { description: 'Identifiants incorrects' },
          429: { description: 'Trop de tentatives (max 5 / 15 min)' },
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: "Renouveler l'Access Token à partir du cookie Refresh Token",
        responses: {
          200: { description: 'Nouveau token généré' },
          401: { description: 'Refresh token manquant, révoqué ou expiré' },
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Déconnexion de la session courante (supprime le cookie)',
        responses: {
          204: { description: 'Session fermée' },
        },
      },
    },
    '/api/auth/logout-all': {
      post: {
        tags: ['Auth'],
        summary: 'Révoquer toutes les sessions de l’utilisateur connecté',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Toutes les sessions révoquées' },
          401: { description: 'Non authentifié' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: "Consulter le profil de l'utilisateur connecté",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Profil utilisateur (sans mot de passe)' },
          401: { description: 'Non authentifié' },
        },
      },
    },
    '/api/agencies': {
      get: {
        tags: ['Agencies'],
        summary: 'Lister toutes les agences',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Liste des agences' },
          401: { description: 'Non authentifié' },
        },
      },
      post: {
        tags: ['Agencies'],
        summary: 'Créer une agence (ADMIN)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/AgencyRequest' } },
          },
        },
        responses: {
          201: { description: 'Agence créée' },
          400: { description: 'Validation échouée' },
          403: { description: 'Accès interdit' },
        },
      },
    },
    '/api/agencies/{id}': {
      get: {
        tags: ['Agencies'],
        summary: "Détail d'une agence",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Détail agence' },
          404: { description: 'Agence introuvable' },
        },
      },
      put: {
        tags: ['Agencies'],
        summary: 'Remplacer une agence (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/AgencyRequest' } },
          },
        },
        responses: { 200: { description: 'Agence mise à jour' }, 403: { description: 'Interdit' }, 404: { description: 'Introuvable' } },
      },
      patch: {
        tags: ['Agencies'],
        summary: 'Modifier partiellement une agence (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Agence modifiée' }, 403: { description: 'Interdit' }, 404: { description: 'Introuvable' } },
      },
      delete: {
        tags: ['Agencies'],
        summary: 'Supprimer une agence sans véhicules (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Agence supprimée' },
          409: { description: 'Agence possède encore des véhicules' },
        },
      },
    },
    '/api/vehicles': {
      get: {
        tags: ['Vehicles'],
        summary: 'Lister les véhicules (filtres, tri, pagination)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'brand', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string', enum: ['ECONOMY', 'COMPACT', 'SUV', 'LUXURY'] } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'available', in: 'query', schema: { type: 'boolean' } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['dailyPrice', 'year', 'createdAt', 'brand', 'model'] } },
          { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
        ],
        responses: {
          200: { description: 'Liste paginée des véhicules' },
          401: { description: 'Non authentifié' },
        },
      },
      post: {
        tags: ['Vehicles'],
        summary: 'Ajouter un véhicule (ADMIN, AGENT)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/VehicleRequest' } },
          },
        },
        responses: {
          201: { description: 'Véhicule créé' },
          400: { description: 'Validation échouée' },
          403: { description: 'Accès interdit' },
          409: { description: 'Immatriculation déjà utilisée' },
        },
      },
    },
    '/api/vehicles/{id}': {
      get: {
        tags: ['Vehicles'],
        summary: "Détail d'un véhicule avec son agence",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Détail véhicule' }, 404: { description: 'Introuvable' } },
      },
      put: {
        tags: ['Vehicles'],
        summary: 'Remplacer un véhicule (ADMIN, AGENT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Véhicule mis à jour' } },
      },
      patch: {
        tags: ['Vehicles'],
        summary: 'Modifier partiellement un véhicule (ADMIN, AGENT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Véhicule modifié' } },
      },
      delete: {
        tags: ['Vehicles'],
        summary: 'Supprimer un véhicule sans réservation active (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Supprimé' }, 403: { description: 'Interdit' }, 409: { description: 'Réservation active existante' } },
      },
    },
    '/api/customers': {
      get: {
        tags: ['Customers'],
        summary: 'Lister les clients (ADMIN/AGENT : tous, CLIENT : le sien)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Liste clients' } },
      },
      post: {
        tags: ['Customers'],
        summary: 'Créer un profil client',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CustomerRequest' } },
          },
        },
        responses: { 201: { description: 'Profil client créé' }, 409: { description: 'Doublon email/permis/userId' } },
      },
    },
    '/api/customers/{id}': {
      get: {
        tags: ['Customers'],
        summary: "Détail d'un client",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Profil client' }, 403: { description: 'Interdit' }, 404: { description: 'Introuvable' } },
      },
      put: {
        tags: ['Customers'],
        summary: 'Remplacer un profil client',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Mis à jour' } },
      },
      patch: {
        tags: ['Customers'],
        summary: 'Modifier partiellement un profil client',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Modifié' } },
      },
      delete: {
        tags: ['Customers'],
        summary: 'Supprimer un client sans réservations actives (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Supprimé' }, 409: { description: 'Réservations actives' } },
      },
    },
    '/api/reservations': {
      get: {
        tags: ['Reservations'],
        summary: 'Lister les réservations autorisées',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'customerId', in: 'query', schema: { type: 'integer' } },
          { name: 'vehicleId', in: 'query', schema: { type: 'integer' } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'] } },
        ],
        responses: { 200: { description: 'Liste des réservations' } },
      },
      post: {
        tags: ['Reservations'],
        summary: 'Créer une réservation (avec vérification de chevauchement et verrou transactionnel)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ReservationRequest' } },
          },
        },
        responses: {
          201: { description: 'Réservation créée en statut PENDING' },
          400: { description: 'Dates invalides' },
          403: { description: 'Accès refusé' },
          404: { description: 'Client ou véhicule introuvable' },
          409: { description: 'Conflit de période / véhicule indisponible' },
        },
      },
    },
    '/api/reservations/recent': {
      get: {
        tags: ['Reservations'],
        summary: 'Lister les réservations les plus récentes',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'limit', in: 'query', schema: { type: 'integer', default: 5 } }],
        responses: { 200: { description: 'Dernières réservations triées par date décroissante' } },
      },
    },
    '/api/reservations/{id}': {
      get: {
        tags: ['Reservations'],
        summary: "Détail d'une réservation",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Détail réservation' }, 403: { description: 'Interdit' }, 404: { description: 'Introuvable' } },
      },
    },
    '/api/reservations/{id}/cancel': {
      patch: {
        tags: ['Reservations'],
        summary: 'Annuler une réservation (libère la période)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Réservation annulée' }, 409: { description: 'Statut incompatible' } },
      },
    },
    '/api/reservations/{id}/confirm': {
      patch: {
        tags: ['Reservations'],
        summary: 'Confirmer une réservation (ADMIN, AGENT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Réservation confirmée' }, 403: { description: 'Interdit' }, 409: { description: 'Conflit ou statut invalide' } },
      },
    },
    '/api/reservations/{id}/complete': {
      patch: {
        tags: ['Reservations'],
        summary: 'Terminer une réservation (ADMIN, AGENT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: { description: 'Réservation terminée' }, 403: { description: 'Interdit' }, 409: { description: 'Statut invalide' } },
      },
    },
    '/api/statistics/general': {
      get: {
        tags: ['Statistics'],
        summary: 'Statistiques générales (ADMIN)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Statistiques générales' }, 403: { description: 'Interdit' } },
      },
    },
    '/api/statistics/reservations': {
      get: {
        tags: ['Statistics'],
        summary: 'Statistiques annuelles des réservations (ADMIN)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'year', in: 'query', schema: { type: 'integer', example: 2026 } }],
        responses: { 200: { description: 'Statistiques annuelles' }, 403: { description: 'Interdit' } },
      },
    },
  },
};