import jwt from 'jsonwebtoken';
import { IUser } from '../models/User';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export class JWTUtil {
  private static getSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }
    return secret;
  }

  public static generateToken(user: IUser): string {
    const payload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, this.getSecret(), { expiresIn: '7d' });
  }

  public static verifyToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.getSecret()) as JWTPayload;
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('Token has expired');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('Invalid token');
      } else {
        throw new Error('Token verification failed');
      }
    }
  }

  public static generateRefreshToken(user: IUser): string {
    const payload = {
      userId: user._id.toString(),
      type: 'refresh'
    };

    return jwt.sign(payload, this.getSecret(), { expiresIn: '30d' });
  }

  public static verifyRefreshToken(token: string): { userId: string } {
    try {
      const decoded = jwt.verify(token, this.getSecret()) as any;

      if (decoded.type !== 'refresh') {
        throw new Error('Invalid refresh token');
      }

      return { userId: decoded.userId };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('Refresh token has expired');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('Invalid refresh token');
      } else {
        throw new Error('Refresh token verification failed');
      }
    }
  }

  public static getTokenFromHeader(authHeader?: string): string | null {
    if (!authHeader) {
      return null;
    }

    // Check for "Bearer TOKEN" format
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      return parts[1];
    }

    return null;
  }
} 