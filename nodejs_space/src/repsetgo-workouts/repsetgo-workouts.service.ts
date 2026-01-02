import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { addRepSetGoStructure } from '../common/workout-structure.utils';

@Injectable()
export class RepsetgoWorkoutsService {
  private readonly logger = new Logger(RepsetgoWorkoutsService.name);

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

    this.logger.log(`findAll query where: ${JSON.stringify(where)}`);
    let workouts = await this.prisma.repsetgo_workouts.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });
    this.logger.log(`findAll returned ${workouts.length} workouts`);
    
    // Sort by difficulty: beginner, intermediate, advanced
    const difficultyOrder: { [key: string]: number } = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
    workouts = workouts.sort((a, b) => {
      const orderA = difficultyOrder[a.difficulty] || 999;
      const orderB = difficultyOrder[b.difficulty] || 999;
      return orderA - orderB;
    });
    
    // Add industry-standard warm-up and cool-down to all workouts
    return workouts.map(workout => addRepSetGoStructure(workout, { adjustDuration: false }));
  }

  async findOne(id: string) {
    const workout = await this.prisma.repsetgo_workouts.findUnique({
      where: { id },
    });
    
    if (!workout) return null;
    
    // Add industry-standard warm-up and cool-down
    return addRepSetGoStructure(workout, { adjustDuration: false });
  }

  async findForUser(userId: string) {
    this.logger.log(`Fetching user profile for user ID: ${userId}`);
    
    // Fetch user profile from database
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        skill_level: true,
        gender: true,
        sport: true,
        goals: true,
        tags: true,
      },
    });

    if (!user) {
      this.logger.warn(`User not found: ${userId}`);
      // Return all workouts if user profile not found
      return this.findAll();
    }

    this.logger.log(`User profile: ${JSON.stringify(user)}`);

    // Build query based on user profile
    const where: any = {};

    // Match difficulty to skill level
    if (user.skill_level) {
      // Map skill levels: beginner -> beginner, intermediate -> intermediate, advanced -> advanced
      where.difficulty = user.skill_level.toLowerCase();
    }

    // Match tags based on sport, goals, and tags
    const userTags: string[] = [];
    
    if (user.sport) {
      userTags.push(user.sport.toLowerCase());
    }
    
    if (user.goals && user.goals.length > 0) {
      // Goals is an array of strings
      const goals = user.goals.map((g) => g.trim().toLowerCase());
      userTags.push(...goals);
    }
    
    if (user.tags && user.tags.length > 0) {
      // Tags is an array of strings
      const tags = user.tags.map((t) => t.trim().toLowerCase());
      userTags.push(...tags);
    }

    this.logger.log(`User tags for matching: ${userTags.join(', ')}`);

    // If we have tags, match workouts that have at least one matching tag
    if (userTags.length > 0) {
      where.tags = {
        hasSome: userTags,
      };
    }

    this.logger.log(`Finding workouts with query: ${JSON.stringify(where)}`);
    
    let workouts = await this.prisma.repsetgo_workouts.findMany({
      where,
      orderBy: { created_at: 'desc' },
      take: 20,
    });

    // If no workouts found with strict matching, try without tags
    if (workouts.length === 0 && where.tags) {
      this.logger.log(`No workouts found with tags, trying without tags filter`);
      delete where.tags;
      workouts = await this.prisma.repsetgo_workouts.findMany({
        where,
        orderBy: { created_at: 'desc' },
        take: 20,
      });
    }

    // If still no workouts and we had difficulty filter, try without it
    if (workouts.length === 0 && where.difficulty) {
      this.logger.log(`No workouts found with difficulty, returning all workouts`);
      workouts = await this.prisma.repsetgo_workouts.findMany({
        orderBy: { created_at: 'desc' },
        take: 20,
      });
    }

    this.logger.log(`findForUser returned ${workouts.length} workouts`);
    
    // Sort by difficulty: beginner, intermediate, advanced
    const difficultyOrder: { [key: string]: number } = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
    workouts = workouts.sort((a, b) => {
      const orderA = difficultyOrder[a.difficulty] || 999;
      const orderB = difficultyOrder[b.difficulty] || 999;
      return orderA - orderB;
    });
    
    // Add industry-standard warm-up and cool-down to all workouts
    return workouts.map(workout => addRepSetGoStructure(workout, { adjustDuration: false }));
  }
}
