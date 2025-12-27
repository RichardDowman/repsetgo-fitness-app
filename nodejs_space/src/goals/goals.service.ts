import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';

@Injectable()
export class GoalsService {
  private readonly logger = new Logger(GoalsService.name);

  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateGoalDto) {
    return this.prisma.goals.create({
      data: {
        user_id: userId,
        type: dto.type,
        title: dto.title,
        description: dto.description,
        target_value: dto.target_value,
        unit: dto.unit,
        start_date: dto.start_date ? new Date(dto.start_date) : new Date(),
        end_date: dto.end_date ? new Date(dto.end_date) : null,
        metadata: dto.metadata || {},
      },
    });
  }

  async findAll(userId: string, status?: string) {
    const where: any = { user_id: userId };
    if (status) {
      where.status = status;
    }

    return this.prisma.goals.findMany({
      where,
      include: {
        badge: true,
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.goals.findFirst({
      where: { id, user_id: userId },
      include: {
        badge: true,
      },
    });
  }

  async update(id: string, userId: string, dto: UpdateGoalDto) {
    const updateData: any = {
      updated_at: new Date(),
    };

    if (dto.current_value !== undefined) {
      updateData.current_value = dto.current_value;
    }
    if (dto.status) {
      updateData.status = dto.status;
    }

    return this.prisma.goals.update({
      where: { id },
      data: updateData,
    });
  }

  async delete(id: string, userId: string) {
    return this.prisma.goals.delete({
      where: { id },
    });
  }

  // Auto-update goal progress based on workout completion
  async updateGoalProgress(userId: string) {
    const activeGoals = await this.findAll(userId, 'active');

    for (const goal of activeGoals) {
      let newValue = goal.current_value;

      if (goal.type === 'workout_frequency') {
        // Count workouts in the current period
        const startDate = goal.start_date;
        const endDate = goal.end_date || new Date();

        const workoutCount = await this.prisma.workouts.count({
          where: {
            user_id: userId,
            date: {
              gte: startDate,
              lte: endDate,
            },
          },
        });

        newValue = workoutCount;
      }

      // Check if goal is completed
      const isCompleted = newValue >= goal.target_value;
      const newStatus = isCompleted ? 'completed' : 'active';

      await this.update(goal.id, userId, {
        current_value: newValue,
        status: newStatus,
      });

      // Award badge if goal has associated badge and is completed
      if (isCompleted && goal.badge_id && newStatus !== goal.status) {
        await this.prisma.user_badges.create({
          data: {
            user_id: userId,
            badge_id: goal.badge_id,
            goal_id: goal.id,
          },
        });
      }
    }
  }
}
