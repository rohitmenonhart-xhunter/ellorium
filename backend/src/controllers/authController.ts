import { Request, Response } from 'express';
import { User, IUser } from '../models/User';
import { JWTUtil } from '../utils/jwt';
import { ApiResponse } from '../types';

interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface AuthResponse {
  user: Omit<IUser, 'password'>;
  token: string;
  refreshToken: string;
}

export class AuthController {
  
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, firstName, lastName, companyName }: RegisterRequest = req.body;

      // Validation
      if (!email || !password || !firstName || !lastName) {
        res.status(400).json({
          success: false,
          message: 'Email, password, first name, and last name are required'
        } as ApiResponse<never>);
        return;
      }

      if (password.length < 6) {
        res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters long'
        } as ApiResponse<never>);
        return;
      }

      // Check if user already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        res.status(409).json({
          success: false,
          message: 'User with this email already exists'
        } as ApiResponse<never>);
        return;
      }

      // Create new user
      const user = new User({
        email: email.toLowerCase(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        companyName: companyName?.trim(),
        isVerified: true // For now, auto-verify users
      });

      await user.save();

      // Generate tokens
      const token = JWTUtil.generateToken(user);
      const refreshToken = JWTUtil.generateRefreshToken(user);

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      console.log(`New user registered: ${email}`);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: user.toJSON(),
          token,
          refreshToken
        }
      } as ApiResponse<AuthResponse>);

    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Registration failed',
        error: error.message
      } as ApiResponse<never>);
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password }: LoginRequest = req.body;

      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: 'Email and password are required'
        } as ApiResponse<never>);
        return;
      }

      // Find user and include password for comparison
      const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        } as ApiResponse<never>);
        return;
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        } as ApiResponse<never>);
        return;
      }

      // Generate tokens
      const token = JWTUtil.generateToken(user);
      const refreshToken = JWTUtil.generateRefreshToken(user);

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      console.log(`User logged in: ${email}`);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: user.toJSON(),
          token,
          refreshToken
        }
      } as ApiResponse<AuthResponse>);

    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Login failed',
        error: error.message
      } as ApiResponse<never>);
    }
  }

  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          success: false,
          message: 'Refresh token is required'
        } as ApiResponse<never>);
        return;
      }

      // Verify refresh token
      const { userId } = JWTUtil.verifyRefreshToken(refreshToken);
      
      // Find user
      const user = await User.findById(userId);
      if (!user) {
        res.status(401).json({
          success: false,
          message: 'User not found'
        } as ApiResponse<never>);
        return;
      }

      // Generate new tokens
      const newToken = JWTUtil.generateToken(user);
      const newRefreshToken = JWTUtil.generateRefreshToken(user);

      res.status(200).json({
        success: true,
        message: 'Token refreshed successfully',
        data: {
          token: newToken,
          refreshToken: newRefreshToken
        }
      } as ApiResponse<{ token: string; refreshToken: string }>);

    } catch (error: any) {
      console.error('Token refresh error:', error);
      res.status(401).json({
        success: false,
        message: 'Token refresh failed',
        error: error.message
      } as ApiResponse<never>);
    }
  }

  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        } as ApiResponse<never>);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Profile retrieved successfully',
        data: req.user.toJSON()
      } as ApiResponse<IUser>);

    } catch (error: any) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get profile',
        error: error.message
      } as ApiResponse<never>);
    }
  }

  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        } as ApiResponse<never>);
        return;
      }

      const { firstName, lastName, companyName } = req.body;
      const user = req.user;

      // Update allowed fields
      if (firstName) user.firstName = firstName.trim();
      if (lastName) user.lastName = lastName.trim();
      if (companyName !== undefined) user.companyName = companyName?.trim() || undefined;

      await user.save();

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: user.toJSON()
      } as ApiResponse<IUser>);

    } catch (error: any) {
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update profile',
        error: error.message
      } as ApiResponse<never>);
    }
  }

  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        } as ApiResponse<never>);
        return;
      }

      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        res.status(400).json({
          success: false,
          message: 'Current password and new password are required'
        } as ApiResponse<never>);
        return;
      }

      if (newPassword.length < 6) {
        res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters long'
        } as ApiResponse<never>);
        return;
      }

      // Get user with password
      const user = await User.findById(req.user._id).select('+password');
      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found'
        } as ApiResponse<never>);
        return;
      }

      // Verify current password
      const isCurrentPasswordValid = await user.comparePassword(currentPassword);
      if (!isCurrentPasswordValid) {
        res.status(400).json({
          success: false,
          message: 'Current password is incorrect'
        } as ApiResponse<never>);
        return;
      }

      // Update password
      user.password = newPassword;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Password changed successfully'
      } as ApiResponse<never>);

    } catch (error: any) {
      console.error('Change password error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to change password',
        error: error.message
      } as ApiResponse<never>);
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    // In a production app, you might want to blacklist the token
    // For now, we'll just send a success response
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    } as ApiResponse<never>);
  }
}

export const authController = new AuthController(); 