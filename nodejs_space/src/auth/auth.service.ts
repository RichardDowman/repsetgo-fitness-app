import { Injectable, ConflictException, UnauthorizedException, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { EmailService } from '../email/email.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    @Inject(forwardRef(() => SubscriptionsService))
    private subscriptionsService: SubscriptionsService,
    private emailService: EmailService,
  ) {}

  async register(registerDto: RegisterDto) {
    const existingUser = await this.prisma.users.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    const user = await this.prisma.users.create({
      data: {
        email: registerDto.email,
        password_hash: passwordHash,
        name: registerDto.name,
      },
    });

    // Send welcome email (non-blocking)
    this.emailService.sendWelcomeEmail(user.email, user.name).catch((error) => {
      console.error(`Failed to send welcome email to ${user.email}:`, error);
    });

    // Trial will be started when user taps "Start 7-Day Free Trial" on paywall screen

    const token = this.jwtService.sign({ sub: user.id, email: user.email, type: 'user' });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.prisma.users.findUnique({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password_hash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({ sub: user.id, email: user.email, type: 'user' });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      skill_level: user.skill_level,
      gender: user.gender,
      goals: user.goals,
      tags: user.tags,
      sport: user.sport,
      onboarding_completed: user.onboarding_completed,
      weekly_workout_goal: user.weekly_workout_goal,
      rest_timer_default: user.rest_timer_default,
      notifications_enabled: user.notifications_enabled,
      weight_unit: user.weight_unit,
      distance_unit: user.distance_unit,
      profile_picture_url: user.profile_picture_url,
      current_streak: user.current_streak,
      longest_streak: user.longest_streak,
      last_workout_date: user.last_workout_date,
      created_at: user.created_at.toISOString(),
    };
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const updateData: any = {};
    
    if (updateProfileDto.name !== undefined) {
      updateData.name = updateProfileDto.name;
    }
    if (updateProfileDto.skill_level !== undefined) {
      updateData.skill_level = updateProfileDto.skill_level;
    }
    if (updateProfileDto.gender !== undefined) {
      updateData.gender = updateProfileDto.gender;
    }
    if (updateProfileDto.goals !== undefined) {
      updateData.goals = updateProfileDto.goals;
    }
    if (updateProfileDto.tags !== undefined) {
      updateData.tags = updateProfileDto.tags;
    }
    if (updateProfileDto.sport !== undefined) {
      updateData.sport = updateProfileDto.sport;
    }
    if (updateProfileDto.weekly_workout_goal !== undefined) {
      updateData.weekly_workout_goal = updateProfileDto.weekly_workout_goal;
    }
    if (updateProfileDto.rest_timer_default !== undefined) {
      updateData.rest_timer_default = updateProfileDto.rest_timer_default;
    }
    if (updateProfileDto.notifications_enabled !== undefined) {
      updateData.notifications_enabled = updateProfileDto.notifications_enabled;
    }
    if (updateProfileDto.onboarding_completed !== undefined) {
      updateData.onboarding_completed = updateProfileDto.onboarding_completed;
    }
    if (updateProfileDto.weight_unit !== undefined) {
      updateData.weight_unit = updateProfileDto.weight_unit;
    }
    if (updateProfileDto.distance_unit !== undefined) {
      updateData.distance_unit = updateProfileDto.distance_unit;
    }

    const user = await this.prisma.users.update({
      where: { id: userId },
      data: updateData,
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      skill_level: user.skill_level,
      gender: user.gender,
      goals: user.goals,
      tags: user.tags,
      sport: user.sport,
      weekly_workout_goal: user.weekly_workout_goal,
      rest_timer_default: user.rest_timer_default,
      notifications_enabled: user.notifications_enabled,
      onboarding_completed: user.onboarding_completed,
      weight_unit: user.weight_unit,
      distance_unit: user.distance_unit,
      current_streak: user.current_streak,
      longest_streak: user.longest_streak,
      last_workout_date: user.last_workout_date,
    };
  }

  async ptLogin(loginDto: LoginDto) {
    const admin = await this.prisma.pt_admins.findUnique({
      where: { email: loginDto.email },
    });

    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, admin.password_hash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({ sub: admin.id, email: admin.email, type: 'admin' });

    return {
      token,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
      },
    };
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { password_hash: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await this.prisma.users.update({
      where: { id: userId },
      data: { password_hash: hashedPassword },
    });
  }

  /**
   * Request password reset
   */
  async forgotPassword(email: string): Promise<void> {
    const user = await this.prisma.users.findUnique({
      where: { email },
    });

    // For security, don't reveal if email exists
    if (!user) {
      console.log(`Password reset requested for non-existent email: ${email}`);
      return;
    }

    // Generate reset token
    const resetToken = this.jwtService.sign(
      { sub: user.id, email: user.email, type: 'password-reset' },
      { expiresIn: '1h' }
    );

    // Store reset token and expiry in database
    await this.prisma.users.update({
      where: { id: user.id },
      data: {
        reset_token: resetToken,
        reset_token_expires: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    // Send password reset email
    console.log(`Sending password reset email to: ${email}`);
    const emailSent = await this.emailService.sendPasswordResetEmail(email, resetToken);
    
    if (emailSent) {
      console.log(`✅ Password reset email sent successfully to ${email}`);
    } else {
      console.error(`❌ Failed to send password reset email to ${email}`);
      // Still log the token as fallback
      console.log('='.repeat(80));
      console.log('PASSWORD RESET TOKEN (Email failed to send)');
      console.log('Email:', email);
      console.log('Reset Token:', resetToken);
      console.log('Reset Link:', `https://repsetgo.app/reset-password?token=${resetToken}`);
      console.log('Token expires in: 1 hour');
      console.log('='.repeat(80));
    }
  }

  /**
   * Reset password using token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      // Verify token
      const payload = this.jwtService.verify(token);
      
      if (payload.type !== 'password-reset') {
        throw new UnauthorizedException('Invalid reset token');
      }

      // Find user with valid reset token
      const user = await this.prisma.users.findFirst({
        where: {
          id: payload.sub,
          reset_token: token,
          reset_token_expires: {
            gt: new Date(),
          },
        },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid or expired reset token');
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password and clear reset token
      await this.prisma.users.update({
        where: { id: user.id },
        data: {
          password_hash: hashedPassword,
          reset_token: null,
          reset_token_expires: null,
        },
      });

      console.log(`Password reset successful for user: ${user.email}`);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Reset token has expired');
      }
      throw error;
    }
  }

  /**
   * Upload profile picture
   */
  async uploadProfilePicture(userId: string, file: Express.Multer.File): Promise<string> {
    try {
      if (!file) {
        throw new Error('No file provided');
      }

      console.log('uploadProfilePicture: Received file', {
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
      });

      // Validate file type
      if (!file.mimetype.startsWith('image/')) {
        throw new Error('File must be an image');
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('File size must be less than 5MB');
      }

      // Convert to base64 data URL for simple storage
      const base64Data = file.buffer.toString('base64');
      const mimeType = file.mimetype;
      const dataUrl = `data:${mimeType};base64,${base64Data}`;

      console.log('uploadProfilePicture: Data URL created, updating database');

      // Update user profile
      await this.prisma.users.update({
        where: { id: userId },
        data: { profile_picture_url: dataUrl },
      });

      console.log('uploadProfilePicture: Profile picture updated successfully');

      return dataUrl;
    } catch (error) {
      console.error('uploadProfilePicture: Error', error);
      throw error;
    }
  }

  /**
   * Remove profile picture
   */
  async removeProfilePicture(userId: string): Promise<void> {
    await this.prisma.users.update({
      where: { id: userId },
      data: { profile_picture_url: null },
    });
  }
}
