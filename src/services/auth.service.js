import { refreshTokenRepository } from '../repositories/refresh-token.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { AppError } from '../utils/AppError.js';
import { signAccessToken } from '../utils/jwt.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import {
  generateRefreshToken,
  getRefreshTokenExpiresAt,
  hashRefreshToken,
} from '../utils/refresh-token.js';

export const authService = {
  async register(data) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError(409, 'Un compte avec cette adresse e-mail existe déjà');
    }

    const hashedPassword = await hashPassword(data.password);
    const fullName = data.name || `${data.firstName} ${data.lastName}`.trim();

    let customerData = null;
    if (data.phone && data.driverLicense) {
      const parts = fullName.split(/\s+/);
      customerData = {
        firstName: data.firstName || parts[0],
        lastName: data.lastName || parts.slice(1).join(' ') || parts[0],
        phone: data.phone,
        driverLicense: data.driverLicense,
      };
    }

    return userRepository.createClientUser({
      name: fullName,
      email: data.email,
      password: hashedPassword,
      customerData,
    });
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AppError(401, 'Adresse e-mail ou mot de passe incorrect');
    }

    const isPasswordValid = await verifyPassword(user.password, password);
    if (!isPasswordValid) {
      throw new AppError(401, 'Adresse e-mail ou mot de passe incorrect');
    }

    const accessToken = signAccessToken(user);
    const rawRefreshToken = generateRefreshToken();
    const tokenHash = hashRefreshToken(rawRefreshToken);

    await refreshTokenRepository.create({
      tokenHash,
      userId: user.id,
      expiresAt: getRefreshTokenExpiresAt(),
    });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  },

  async refresh(rawRefreshToken) {
    if (!rawRefreshToken) {
      throw new AppError(401, 'Refresh token manquant');
    }

    const tokenHash = hashRefreshToken(rawRefreshToken);
    const storedToken = await refreshTokenRepository.findByTokenHash(tokenHash);

    if (!storedToken || storedToken.revokedAt || storedToken.expiresAt <= new Date()) {
      throw new AppError(401, 'Refresh token invalide ou expiré');
    }

    const newRawRefreshToken = generateRefreshToken();
    const newTokenHash = hashRefreshToken(newRawRefreshToken);

    await refreshTokenRepository.rotateToken({
      oldTokenId: storedToken.id,
      newTokenHash,
      userId: storedToken.user.id,
      expiresAt: getRefreshTokenExpiresAt(),
    });

    const accessToken = signAccessToken(storedToken.user);

    return {
      accessToken,
      refreshToken: newRawRefreshToken,
      user: storedToken.user,
    };
  },

  async logout(rawRefreshToken) {
    if (rawRefreshToken) {
      const tokenHash = hashRefreshToken(rawRefreshToken);
      await refreshTokenRepository.revokeByTokenHash(tokenHash);
    }
  },

  async logoutAll(userId) {
    await refreshTokenRepository.revokeAllForUser(userId);
  },

  async getMe(userId) {
    const user = await userRepository.findSafeById(userId);
    if (!user) {
      throw new AppError(404, 'Utilisateur introuvable');
    }
    return user;
  },
};