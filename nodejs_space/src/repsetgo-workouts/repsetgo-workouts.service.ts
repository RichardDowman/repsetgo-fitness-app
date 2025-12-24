import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RepsetgoWorkoutsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: {
    difficulty?: string;
    tags?: string[];
    skillLevel?: string;
    userTags?: string[];
  }) {
    const where: any = {};

    if (filters?.difficulty) {
      where.difficulty = filters.difficulty;
    }

    if (filters?.tags && filters.tags.length > 0) {
      where.tags = {
        hasSome: filters.tags,
      };
    }

    return this.prisma.repsetgo_workouts.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.repsetgo_workouts.findUnique({
      where: { id },
    });
  }

  async findForUser(userProfile: {
    skillLevel?: string;
    tags?: string[];
  }) {
    const where: any = {};

    if (userProfile.skillLevel) {
      where.difficulty = userProfile.skillLevel;
    }

    if (userProfile.tags && userProfile.tags.length > 0) {
      where.tags = {
        hasSome: userProfile.tags,
      };
    }

    return this.prisma.repsetgo_workouts.findMany({
      where,
      orderBy: { created_at: 'desc' },
      take: 20,
    });
  }
}
