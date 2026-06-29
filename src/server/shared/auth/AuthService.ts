import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { UserRepository } from "@/server/shared/auth/UserRepository";
import { SessionRepository } from "@/server/shared/auth/SessionRepository";
import { RefreshTokenRepository } from "@/server/shared/auth/RefreshTokenRepository";
import { TrustedDeviceRepository } from "@/server/shared/auth/TrustedDeviceRepository";
import { PasswordResetTokenRepository } from "@/server/shared/auth/PasswordResetTokenRepository";
import { AuditLogService } from "@/server/admin/audit/AuditLogService";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";
import { AppError, ConflictError, UnauthorizedError, NotFoundError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";
import { SubscriptionService } from "@/server/user/billing/SubscriptionService";

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) throw new Error('JWT_SECRET environment variable is required');
const JWT_SECRET: string = jwtSecret;

interface JWTPayload {
  userId: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export class AuthService {
  private userRepo = new UserRepository();
  private sessionRepo = new SessionRepository();
  private tokenRepo = new RefreshTokenRepository();
  private deviceRepo = new TrustedDeviceRepository();
  private resetTokenRepo = new PasswordResetTokenRepository();
  private auditLog = new AuditLogService();
  private analytics = new AnalyticsTrackingService();
  private subscriptionService = new SubscriptionService();

  /**
   * Hashes plain-text string using SHA-256 for token storage.
   */
  private hashSha256(val: string): string {
    return crypto.createHash('sha256').update(val).digest('hex');
  }

  private async ensureUserRole() {
    return prisma.role.upsert({
      where: { name: 'USER' },
      update: {
        description: 'Standard system user',
      },
      create: {
        name: 'USER',
        description: 'Standard system user',
      },
    });
  }

  private async ensureFreePlan() {
    return prisma.plan.upsert({
      where: { slug: 'free' },
      update: {
        name: 'FREE',
        description: 'Free tier for new users',
        price: 0,
        durationDays: 0,
        dailyAIQuota: 3,
        maxTeams: 2,
        maxProjects: 5,
        maxGoals: 10,
        maxTrips: 5,
        maxWishlist: 10,
        isLifetime: false,
        isActive: true,
      },
      create: {
        name: 'FREE',
        slug: 'free',
        description: 'Free tier for new users',
        price: 0,
        durationDays: 0,
        dailyAIQuota: 3,
        maxTeams: 2,
        maxProjects: 5,
        maxGoals: 10,
        maxTrips: 5,
        maxWishlist: 10,
        isLifetime: false,
        isActive: true,
      },
    });
  }

  /**
   * Registers a new user.
   */
  async register(data: any, requestId?: string) {
    const existingEmail = await this.userRepo.findByEmail(data.email);
    if (existingEmail) {
      throw new ConflictError('Email already registered');
    }

    const existingUsername = await this.userRepo.findByUsername(data.username);
    if (existingUsername) {
      throw new ConflictError('Username already registered');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const userRole = await this.ensureUserRole();

    // Create user and link to USER role
    const newUser = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash: hashedPassword,
        name: data.name || null,
        roles: {
          connect: { id: userRole.id },
        },
        profile: {
          create: { fullName: data.name || null },
        },
        settings: {
          create: {},
        },
        aiConsent: {
          create: {},
        },
        notificationPreference: {
          create: {},
        },
        privacyPreference: {
          create: {},
        },
        aiQuota: {
          create: {
            dailyLimit: 3,
          },
        },
      },
      include: {
        roles: {
          include: { permissions: true },
        },
      },
    });

    await this.ensureFreePlan();
    await this.subscriptionService.createDefaultSubscription(newUser.id);

    await this.auditLog.log({ userId: newUser.id, action: 'USER_REGISTERED', resource: 'User', resourceId: newUser.id, metadata: { email: newUser.email, username: newUser.username }, requestId });
    await this.analytics.trackUserEvent(newUser.id, 'USER_REGISTERED', 'AUTH', { email: newUser.email });

    return {
      id: newUser.id,
      email: newUser.email,
      username: newUser.username,
      name: newUser.name,
      avatar: newUser.avatar,
      status: newUser.status,
    };
  }

  /**
   * Authenticates user, registers active session, and issues tokens.
   */
  async login(data: any, ip: string, userAgent: string, requestId?: string) {
    // Find user by email or username
    let user = await this.userRepo.findByEmail(data.usernameOrEmail);
    if (!user) {
      user = await this.userRepo.findByUsername(data.usernameOrEmail);
    }

    if (!user) {
      await this.auditLog.log({ userId: undefined, action: 'LOGIN_FAILED', resource: 'User', resourceId: data.usernameOrEmail, metadata: { reason: 'user_not_found', ip }, ipAddress: ip, userAgent, severity: 'MEDIUM', requestId });
      throw new UnauthorizedError('Invalid email/username or password');
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!passwordMatch) {
      await this.auditLog.log({ userId: user.id, action: 'LOGIN_FAILED', resource: 'User', resourceId: user.id, metadata: { reason: 'wrong_password', ip }, ipAddress: ip, userAgent, severity: 'MEDIUM', requestId });
      throw new UnauthorizedError('Invalid email/username or password');
    }

    // Check trusted device
    if (data.rememberDevice && data.deviceFingerprint) {
      const existingDevice = await this.deviceRepo.findByFingerprint(data.deviceFingerprint);
      if (!existingDevice) {
        await prisma.trustedDevice.create({
          data: {
            userId: user.id,
            deviceFingerprint: data.deviceFingerprint,
            deviceName: data.deviceName || 'Unknown Device',
            isTrusted: true,
          },
        });
      } else {
        await prisma.trustedDevice.update({
          where: { id: existingDevice.id },
          data: { lastUsedAt: new Date() },
        });
      }
    }

    // Calculate session and token expirations
    const sessionDurationDays = data.rememberDevice ? 30 : 1;
    const sessionExpiresAt = new Date();
    sessionExpiresAt.setDate(sessionExpiresAt.getDate() + sessionDurationDays);

    const refreshExpiresAt = new Date();
    refreshExpiresAt.setDate(refreshExpiresAt.getDate() + 30);

    // Create active session in DB
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        deviceName: data.deviceName || 'Unknown Device',
        ipAddress: ip,
        userAgent: userAgent,
        expiresAt: sessionExpiresAt,
      },
    });

    // Generate JWT access & refresh tokens
    const roles = user.roles.map((r) => r.name);
    const permissions = user.roles.flatMap((r) => r.permissions.map((p) => p.name));

    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      roles,
      permissions,
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
    const rawRefreshToken = crypto.randomBytes(40).toString('hex');
    const refreshTokenHash = this.hashSha256(rawRefreshToken);

    // Store hashed refresh token in DB
    await prisma.refreshToken.create({
      data: {
        tokenHash: refreshTokenHash,
        userId: user.id,
        expiresAt: refreshExpiresAt,
      },
    });

    await this.auditLog.log({ userId: user.id, action: 'USER_LOGIN', resource: 'Session', resourceId: session.id, metadata: { deviceName: data.deviceName, ip }, requestId });
    await this.analytics.trackUserEvent(user.id, 'USER_LOGIN', 'AUTH', { deviceName: data.deviceName });

    return {
      accessToken,
      refreshToken: rawRefreshToken,
      sessionId: session.id,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        name: user.name,
        avatar: user.avatar,
        status: user.status,
        roles,
        permissions,
      },
    };
  }

  /**
   * Refreshes JWT credentials utilizing refresh token rotation.
   */
  async refresh(rawRefreshToken: string) {
    const tokenHash = this.hashSha256(rawRefreshToken);
    const storedToken = await this.tokenRepo.findActiveByHash(tokenHash);

    if (!storedToken) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    // Revoke old refresh token (Rotation)
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });

    // Get user details
    const user = await prisma.user.findUnique({
      where: { id: storedToken.userId },
      include: { roles: { include: { permissions: true } } },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedError('User account suspended or not found');
    }

    // Generate new keys
    const roles = user.roles.map((r) => r.name);
    const permissions = user.roles.flatMap((r) => r.permissions.map((p) => p.name));

    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      roles,
      permissions,
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
    const newRawRefreshToken = crypto.randomBytes(40).toString('hex');
    const newRefreshTokenHash = this.hashSha256(newRawRefreshToken);

    const refreshExpiresAt = new Date();
    refreshExpiresAt.setDate(refreshExpiresAt.getDate() + 30);

    // Save new hashed token
    await prisma.refreshToken.create({
      data: {
        tokenHash: newRefreshTokenHash,
        userId: user.id,
        expiresAt: refreshExpiresAt,
      },
    });

    return {
      accessToken,
      refreshToken: newRawRefreshToken,
    };
  }

  /**
   * Logouts user session and revokes tokens.
   */
  async logout(rawRefreshToken: string, sessionId?: string, requestId?: string) {
    const tokenHash = this.hashSha256(rawRefreshToken);
    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (storedToken) {
      await prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revokedAt: new Date() },
      });
    }

    if (sessionId) {
      await prisma.session.update({
        where: { id: sessionId },
        data: { isActive: false },
      });
    }

    const userId = storedToken?.userId;
    await this.auditLog.log({ userId: userId || 'unknown', action: 'USER_LOGOUT', resource: 'Session', resourceId: sessionId || 'unknown', metadata: { sessionId }, requestId });
    if (userId) {
      await this.analytics.trackUserEvent(userId, 'USER_LOGOUT', 'AUTH', { sessionId });
    }

    return { success: true };
  }

  /**
   * Creates a password reset token.
   */
  async forgotPassword(email: string, requestId?: string) {
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      // Return mock success to prevent email enumeration attacks
      return { success: true, message: 'If email exists, reset token was sent.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = this.hashSha256(resetToken);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // Valid for 1 hour

    await prisma.passwordResetToken.create({
      data: {
        tokenHash: resetTokenHash,
        email,
        expiresAt,
      },
    });

    console.log(`[SMTP Mock]: Send email to ${email} with token: ${resetToken}`);

    await this.auditLog.log({ userId: user.id, action: 'PASSWORD_RESET_REQUESTED', resource: 'User', resourceId: user.id, metadata: { email }, severity: 'HIGH', requestId });

    return { success: true, message: 'If email exists, reset token was sent.', mockToken: resetToken };
  }

  /**
   * Resets password using verification token.
   */
  async resetPassword(token: string, newPassword: string, requestId?: string) {
    const tokenHash = this.hashSha256(token);
    const storedToken = await this.resetTokenRepo.findActiveByHash(tokenHash);

    if (!storedToken) {
      throw new AppError(400, 'Invalid or expired reset token');
    }

    const user = await this.userRepo.findByEmail(storedToken.email);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password and delete reset token
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHashedPassword },
      }),
      prisma.passwordResetToken.delete({
        where: { id: storedToken.id },
      }),
    ]);

    await this.auditLog.log({ userId: user.id, action: 'PASSWORD_RESET_COMPLETED', resource: 'User', resourceId: user.id, metadata: {}, severity: 'HIGH', requestId });

    return { success: true };
  }

  /**
   * Updates PIN settings.
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    const passwordMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!passwordMatch) throw new UnauthorizedError('Current password is incorrect');

    const newHashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHashedPassword },
    });

    await this.auditLog.log({ userId, action: 'PASSWORD_CHANGED', resource: 'User', resourceId: userId, metadata: {}, severity: 'HIGH' });
    return { success: true };
  }

  async setupPin(userId: string, pin: string) {
    const hashedPin = await bcrypt.hash(pin, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { pinHash: hashedPin },
    });
    return { success: true };
  }

  /**
   * Unlocks screen using user PIN.
   */
  async unlockWithPin(userId: string, pin: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.pinHash) {
      throw new AppError(400, 'PIN unlock not set up');
    }

    const pinMatch = await bcrypt.compare(pin, user.pinHash);
    if (!pinMatch) {
      throw new UnauthorizedError('Incorrect PIN');
    }

    return { success: true };
  }
}
export default AuthService;
