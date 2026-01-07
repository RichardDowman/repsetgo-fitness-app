import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController, ProfileController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAdminStrategy } from './strategies/jwt-admin.strategy';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'repspt-secret-key-change-in-production',
      signOptions: { expiresIn: '30d' },
    }),
    forwardRef(() => SubscriptionsModule),
    EmailModule,
  ],
  controllers: [AuthController, ProfileController],
  providers: [AuthService, JwtStrategy, JwtAdminStrategy],
  exports: [AuthService],
})
export class AuthModule {}
