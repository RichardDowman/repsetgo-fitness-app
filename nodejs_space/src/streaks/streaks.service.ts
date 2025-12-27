import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StreaksService {
  private readonly logger = new Logger(StreaksService.name);

  constructor(private prisma: PrismaService) {}

  async getUserStreaks(userId: string) {
    return this.prisma.streak_records.findMany({
      where: { user_id: userId },
      orderBy: { current_count: 'desc' },
    });
  }

  async getTopStreaks(userId: string, limit: number = 3) {
    const streaks = await this.prisma.streak_records.findMany({
      where: {
        user_id: userId,
        current_count: { gt: 0 },
      },
      orderBy: { current_count: 'desc' },
      take: limit,
    });

    return streaks.map(streak => this.formatStreakDescription(streak));
  }

  private formatStreakDescription(streak: any) {
    let description = '';

    switch (streak.streak_type) {
      case 'daily_workout':
        description = `${streak.current_count} days workout streak`;
        break;
      case 'weekly_consistency':
        description = `${streak.current_count} weeks consistency streak`;
        break;
      case 'exercise_specific':
        description = `${streak.exercise_name} - ${streak.current_count} sessions streak`;
        break;
      case 'distance_specific':
        const distance = streak.metadata?.distance || '5k';
        description = `${distance} running streak - ${streak.current_count} sessions`;
        break;
      default:
        description = `${streak.current_count} streak`;
    }

    return {
      ...streak,
      description,
      isActive: this.isStreakActive(streak.last_activity_date),
    };
  }

  private isStreakActive(lastActivityDate: Date | null): boolean {
    if (!lastActivityDate) return false;

    const now = new Date();
    const lastActivity = new Date(lastActivityDate);
    const daysDiff = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

    // Streak is active if last activity was today or yesterday
    return daysDiff <= 1;
  }

  async updateStreaksAfterWorkout(userId: string, workoutData?: any) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Update or create daily workout streak
    let dailyStreak = await this.prisma.streak_records.findFirst({
      where: {
        user_id: userId,
        streak_type: 'daily_workout',
      },
    });

    if (!dailyStreak) {
      dailyStreak = await this.prisma.streak_records.create({
        data: {
          user_id: userId,
          streak_type: 'daily_workout',
          current_count: 1,
          best_count: 1,
          last_activity_date: today,
        },
      });
    } else {
      const lastActivity = new Date(dailyStreak.last_activity_date || new Date());
      lastActivity.setHours(0, 0, 0, 0);

      const daysDiff = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

      if (daysDiff === 0) {
        // Already worked out today, do nothing
      } else if (daysDiff === 1) {
        // Consecutive day
        const newCount = dailyStreak.current_count + 1;
        await this.prisma.streak_records.update({
          where: { id: dailyStreak.id },
          data: {
            current_count: newCount,
            best_count: Math.max(newCount, dailyStreak.best_count),
            last_activity_date: today,
          },
        });
      } else {
        // Streak broken, reset
        await this.prisma.streak_records.update({
          where: { id: dailyStreak.id },
          data: {
            current_count: 1,
            last_activity_date: today,
          },
        });
      }
    }

    // Update exercise-specific streaks if workout data provided
    if (workoutData && workoutData.exercises) {
      for (const exercise of workoutData.exercises) {
        await this.updateExerciseStreak(userId, exercise.exercise_name, today);
      }
    }

    // Update user's streak fields in users table
    await this.syncUserStreakFields(userId);
  }

  private async updateExerciseStreak(userId: string, exerciseName: string, today: Date) {
    let exerciseStreak = await this.prisma.streak_records.findFirst({
      where: {
        user_id: userId,
        streak_type: 'exercise_specific',
        exercise_name: exerciseName,
      },
    });

    if (!exerciseStreak) {
      await this.prisma.streak_records.create({
        data: {
          user_id: userId,
          streak_type: 'exercise_specific',
          exercise_name: exerciseName,
          current_count: 1,
          best_count: 1,
          last_activity_date: today,
        },
      });
    } else {
      const daysSinceLastActivity = this.getDaysDiff(
        new Date(exerciseStreak.last_activity_date || new Date()),
        today
      );

      // Exercise streaks count total sessions, not consecutive days
      const newCount = exerciseStreak.current_count + 1;
      await this.prisma.streak_records.update({
        where: { id: exerciseStreak.id },
        data: {
          current_count: newCount,
          best_count: Math.max(newCount, exerciseStreak.best_count),
          last_activity_date: today,
        },
      });
    }
  }

  private getDaysDiff(date1: Date, date2: Date): number {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    d1.setHours(0, 0, 0, 0);
    d2.setHours(0, 0, 0, 0);
    return Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
  }

  private async syncUserStreakFields(userId: string) {
    const dailyStreak = await this.prisma.streak_records.findFirst({
      where: {
        user_id: userId,
        streak_type: 'daily_workout',
      },
    });

    if (dailyStreak) {
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          current_streak: dailyStreak.current_count,
          longest_streak: dailyStreak.best_count,
        },
      });
    }
  }
}
