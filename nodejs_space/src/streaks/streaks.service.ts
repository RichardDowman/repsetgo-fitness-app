import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface WeeklyStreakInfo {
  currentWeeklyStreak: number;
  longestWeeklyStreak: number;
  weeklyWorkoutGoal: number;
  workoutsThisWeek: number;
  workoutsNeeded: number;
  daysUntilWeekEnd: number;
  message: string;
  showRestDayReminder: boolean;
  streakAtRisk: boolean;
}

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
    
    // Also check weekly streak after each workout
    await this.checkAndUpdateWeeklyStreak(userId);
  }

  // ============================================================
  // WEEKLY STREAK METHODS
  // ============================================================

  /**
   * Get comprehensive weekly streak info for a user
   */
  async getWeeklyStreakInfo(userId: string): Promise<WeeklyStreakInfo> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        weekly_workout_goal: true,
        current_weekly_streak: true,
        longest_weekly_streak: true,
        last_streak_check_date: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Get current week's workout count (Sunday to Saturday)
    const { startOfWeek, endOfWeek, daysUntilWeekEnd } = this.getWeekBoundaries();
    
    const workoutsThisWeek = await this.prisma.workouts.count({
      where: {
        user_id: userId,
        date: {
          gte: startOfWeek,
          lte: endOfWeek,
        },
      },
    });

    const workoutsNeeded = Math.max(0, user.weekly_workout_goal - workoutsThisWeek);
    const showRestDayReminder = workoutsThisWeek >= user.weekly_workout_goal;
    const streakAtRisk = daysUntilWeekEnd <= 2 && workoutsNeeded > 0;

    // Generate smart message
    const message = this.generateStreakMessage(
      user.current_weekly_streak,
      user.weekly_workout_goal,
      workoutsThisWeek,
      workoutsNeeded,
      daysUntilWeekEnd,
      showRestDayReminder,
      streakAtRisk,
    );

    return {
      currentWeeklyStreak: user.current_weekly_streak,
      longestWeeklyStreak: user.longest_weekly_streak,
      weeklyWorkoutGoal: user.weekly_workout_goal,
      workoutsThisWeek,
      workoutsNeeded,
      daysUntilWeekEnd,
      message,
      showRestDayReminder,
      streakAtRisk,
    };
  }

  /**
   * Check and update weekly streaks (called after workout completion)
   */
  async checkAndUpdateWeeklyStreak(userId: string): Promise<void> {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday, 6 = Saturday

    // Only process on Sunday (week end) or Monday (start of new week)
    if (dayOfWeek !== 0 && dayOfWeek !== 1) {
      return;
    }

    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        weekly_workout_goal: true,
        current_weekly_streak: true,
        longest_weekly_streak: true,
        last_streak_check_date: true,
      },
    });

    if (!user) return;

    // Prevent double-counting (only check once per week)
    if (user.last_streak_check_date) {
      const lastCheck = new Date(user.last_streak_check_date);
      const daysSinceLastCheck = Math.floor(
        (today.getTime() - lastCheck.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (daysSinceLastCheck < 7) {
        return; // Already checked this week
      }
    }

    // Get previous week's workout count
    const { startOfWeek: prevWeekStart, endOfWeek: prevWeekEnd } =
      this.getPreviousWeekBoundaries();

    const workoutsLastWeek = await this.prisma.workouts.count({
      where: {
        user_id: userId,
        date: {
          gte: prevWeekStart,
          lte: prevWeekEnd,
        },
      },
    });

    const goalMet = workoutsLastWeek >= user.weekly_workout_goal;

    let newStreak = user.current_weekly_streak;
    if (goalMet) {
      newStreak += 1;
    } else {
      newStreak = 0; // Reset streak
    }

    const newLongest = Math.max(newStreak, user.longest_weekly_streak);

    await this.prisma.users.update({
      where: { id: userId },
      data: {
        current_weekly_streak: newStreak,
        longest_weekly_streak: newLongest,
        last_streak_check_date: today,
      },
    });

    this.logger.log(
      `Weekly streak updated for user ${userId}: ${user.current_weekly_streak} -> ${newStreak} (Goal: ${user.weekly_workout_goal}, Completed: ${workoutsLastWeek})`,
    );

    // Check for streak badges
    await this.checkStreakBadges(userId, newStreak);
  }

  /**
   * Award streak achievement badges
   */
  private async checkStreakBadges(userId: string, weeklyStreak: number): Promise<void> {
    const streakMilestones = [
      { weeks: 4, badgeName: 'Monthly Warrior' },
      { weeks: 12, badgeName: 'Quarter Champion' },
      { weeks: 26, badgeName: 'Half Year Hero' },
      { weeks: 52, badgeName: 'Consistent Champion' },
      { weeks: 100, badgeName: 'Century Club' },
    ];

    for (const milestone of streakMilestones) {
      if (weeklyStreak === milestone.weeks) {
        // Find the badge
        const badge = await this.prisma.badges.findFirst({
          where: { name: milestone.badgeName },
        });

        if (badge) {
          // Check if user already has this badge
          const existingBadge = await this.prisma.user_badges.findFirst({
            where: {
              user_id: userId,
              badge_id: badge.id,
            },
          });

          if (!existingBadge) {
            // Award the badge
            await this.prisma.user_badges.create({
              data: {
                user_id: userId,
                badge_id: badge.id,
                seen: false,
              },
            });
            this.logger.log(
              `Awarded ${milestone.badgeName} badge to user ${userId} for ${weeklyStreak}-week streak`,
            );
          }
        }
      }
    }
  }

  /**
   * Generate context-aware streak message
   */
  private generateStreakMessage(
    currentStreak: number,
    weeklyGoal: number,
    workoutsThisWeek: number,
    workoutsNeeded: number,
    daysLeft: number,
    showRestReminder: boolean,
    streakAtRisk: boolean,
  ): string {
    // No streak yet
    if (currentStreak === 0) {
      if (workoutsThisWeek === 0) {
        return `Complete ${weeklyGoal} workouts this week to start your streak!`;
      } else if (workoutsNeeded > 0) {
        return `${workoutsNeeded} more workout${workoutsNeeded > 1 ? 's' : ''} needed this week to start your streak!`;
      } else {
        return `Great job! Complete ${weeklyGoal} workouts next week to start your streak.`;
      }
    }

    // Rest day reminder (hit goal this week)
    if (showRestReminder) {
      return `You've hit your ${weeklyGoal}-workout goal this week! Time for some well-deserved rest.`;
    }

    // Streak at risk (2 days or less left, haven't hit goal)
    if (streakAtRisk) {
      const urgency = daysLeft === 0 ? 'today' : daysLeft === 1 ? 'tomorrow' : 'this weekend';
      return `Complete ${workoutsNeeded} more workout${workoutsNeeded > 1 ? 's' : ''} ${urgency} to maintain your ${currentStreak}-week streak!`;
    }

    // On track
    if (workoutsNeeded > 0) {
      return `${workoutsThisWeek}/${weeklyGoal} workouts done. Keep your ${currentStreak}-week streak alive!`;
    }

    // Already hit goal mid-week
    return `${currentStreak}-week streak! You've hit this week's goal. Keep it going!`;
  }

  /**
   * Get current week boundaries (Sunday to Saturday)
   */
  private getWeekBoundaries(): {
    startOfWeek: Date;
    endOfWeek: Date;
    daysUntilWeekEnd: number;
  } {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sunday, 6 = Saturday

    // Start of week (Sunday 00:00:00)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);

    // End of week (Saturday 23:59:59)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const daysUntilWeekEnd = 6 - dayOfWeek;

    return { startOfWeek, endOfWeek, daysUntilWeekEnd };
  }

  /**
   * Get previous week boundaries
   */
  private getPreviousWeekBoundaries(): { startOfWeek: Date; endOfWeek: Date } {
    const now = new Date();
    const dayOfWeek = now.getDay();

    // Start of previous week (Sunday)
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek - 7);
    startOfWeek.setHours(0, 0, 0, 0);

    // End of previous week (Saturday)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return { startOfWeek, endOfWeek };
  }
}
