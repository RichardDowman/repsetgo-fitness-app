import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'repspt-secret-key-change-in-production',
    });
  }

  async validate(payload: any) {
    if (payload.type !== 'user') {
      throw new UnauthorizedException('Invalid token type');
    }

    const user = await this.prisma.users.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return { 
      sub: user.id,  // 'sub' is standard JWT claim for user ID
      userId: user.id, 
      email: user.email, 
      name: user.name,
      skillLevel: user.skill_level,
      gender: user.gender,
      goals: user.goals,
      tags: user.tags,
      sport: user.sport,
    };
  }
}
