import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AchievementsService {
  constructor(private prisma: PrismaService) {}

  async getAllAchievements() {
    return this.prisma.achievements.findMany({
      orderBy: { points: 'asc' },
    });
  }

  async getUserAchievements(userId: string) {
    const userAchievements = await this.prisma.user_achievements.findMany({
      where: { user_id: userId },
      include: { achievement: true },
      orderBy: { unlocked_at: 'desc' },
    });

    return userAchievements;
  }

  async checkAndUnlockAchievements(userId: string) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      include: {
        workouts: true,
        personal_records: true,
        user_achievements: true,
      },
    });

    if (!user) return [];

    const allAchievements = await this.prisma.achievements.findMany();
    const unlockedIds = user.user_achievements.map((ua) => ua.achievement_id);
    const newlyUnlocked = [];

    for (const achievement of allAchievements) {
      if (unlockedIds.includes(achievement.id)) continue;

      const requirement = achievement.requirement as any;
      let shouldUnlock = false;

      switch (requirement.type) {
        case 'workout_count':
          shouldUnlock = user.workouts.length >= requirement.value;
          break;
        case 'streak':
          shouldUnlock = user.current_streak >= requirement.value;
          break;
        case 'pr_count':
          shouldUnlock = user.personal_records.length >= requirement.value;
          break;
        case 'single_workout_volume':
          // Check if any workout has volume >= requirement.value
          const workoutsWithExercises = await this.prisma.workouts.findMany({
            where: { user_id: userId },
            include: { exercises: true },
          });
          
          for (const workout of workoutsWithExercises) {
            let totalVolume = 0;
            for (const exercise of workout.exercises) {
              const sets = exercise.sets as any[];
              totalVolume += sets.reduce(
                (sum, s) => sum + (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0),
                0,
              );
            }
            if (totalVolume >= requirement.value) {
              shouldUnlock = true;
              break;
            }
          }
          break;
      }

      if (shouldUnlock) {
        const unlocked = await this.prisma.user_achievements.create({
          data: {
            user_id: userId,
            achievement_id: achievement.id,
          },
          include: { achievement: true },
        });
        newlyUnlocked.push(unlocked);
      }
    }

    return newlyUnlocked;
  }

  async getUserStats(userId: string) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      include: {
        workouts: true,
        personal_records: true,
        user_achievements: { include: { achievement: true } },
      },
    });

    if (!user) return null;

    const totalPoints = user.user_achievements.reduce(
      (sum, ua) => sum + ua.achievement.points,
      0,
    );

    return {
      totalWorkouts: user.workouts.length,
      currentStreak: user.current_streak,
      longestStreak: user.longest_streak,
      totalPRs: user.personal_records.length,
      achievementsUnlocked: user.user_achievements.length,
      totalPoints,
    };
  }
}
