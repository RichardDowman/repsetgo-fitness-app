import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BadgesService {
  private readonly logger = new Logger(BadgesService.name);

  constructor(private prisma: PrismaService) {}

  async getAllBadges() {
    return this.prisma.badges.findMany({
      orderBy: [
        { category: 'asc' },
        { tier: 'asc' },
      ],
    });
  }

  async getUserBadges(userId: string) {
    return this.prisma.user_badges.findMany({
      where: { user_id: userId },
      include: {
        badge: true,
        goal: true,
      },
      orderBy: { earned_at: 'desc' },
    });
  }

  async getUnseenBadges(userId: string) {
    return this.prisma.user_badges.findMany({
      where: {
        user_id: userId,
        seen: false,
      },
      include: {
        badge: true,
      },
    });
  }

  async markBadgeAsSeen(userBadgeId: string) {
    return this.prisma.user_badges.update({
      where: { id: userBadgeId },
      data: { seen: true },
    });
  }

  async markAllBadgesAsSeen(userId: string) {
    return this.prisma.user_badges.updateMany({
      where: {
        user_id: userId,
        seen: false,
      },
      data: { seen: true },
    });
  }

  // Auto-award badges based on user achievements
  async checkAndAwardBadges(userId: string) {
    const badges = await this.getAllBadges();
    const userBadges = await this.getUserBadges(userId);
    const earnedBadgeIds = new Set(userBadges.map(ub => ub.badge_id));

    const newlyEarnedBadges = [];

    for (const badge of badges) {
      // Skip if already earned
      if (earnedBadgeIds.has(badge.id)) continue;

      let shouldAward = false;

      if (badge.criteria_type === 'workout_count') {
        const workoutCount = await this.prisma.workouts.count({
          where: { user_id: userId },
        });
        shouldAward = workoutCount >= (badge.criteria_value || 0);
      }

      if (badge.criteria_type === 'streak_days') {
        const user = await this.prisma.users.findUnique({
          where: { id: userId },
          select: { longest_streak: true },
        });
        shouldAward = (user?.longest_streak || 0) >= (badge.criteria_value || 0);
      }

      if (badge.criteria_type === 'weekly_consistency') {
        // Check for consecutive weeks with required workout count
        // For "Consistency King": 12 weeks with 4+ workouts each
        const requiredWeeks = badge.criteria_value || 4;
        const minWorkoutsPerWeek = badge.name === 'Consistency King' ? 4 : 3;
        
        const weeksAgo = new Date();
        weeksAgo.setDate(weeksAgo.getDate() - requiredWeeks * 7);

        const workouts = await this.prisma.workouts.findMany({
          where: {
            user_id: userId,
            date: { gte: weeksAgo },
          },
          select: { date: true },
          orderBy: { date: 'asc' },
        });

        // Group workouts by week
        const weekCounts = new Map();
        workouts.forEach(w => {
          const weekKey = this.getWeekKey(new Date(w.date));
          weekCounts.set(weekKey, (weekCounts.get(weekKey) || 0) + 1);
        });

        // Check for consecutive weeks meeting the criteria
        let consecutiveWeeks = 0;
        let maxConsecutiveWeeks = 0;
        const sortedWeeks = Array.from(weekCounts.keys()).sort();
        
        sortedWeeks.forEach((weekKey, index) => {
          const count = weekCounts.get(weekKey) || 0;
          
          if (count >= minWorkoutsPerWeek) {
            consecutiveWeeks++;
            maxConsecutiveWeeks = Math.max(maxConsecutiveWeeks, consecutiveWeeks);
          } else {
            consecutiveWeeks = 0;
          }
        });

        shouldAward = maxConsecutiveWeeks >= requiredWeeks;
      }

      if (shouldAward) {
        const newBadge = await this.prisma.user_badges.create({
          data: {
            user_id: userId,
            badge_id: badge.id,
          },
          include: {
            badge: true,
          },
        });
        newlyEarnedBadges.push(newBadge);
        this.logger.log(`Awarded badge ${badge.name} to user ${userId}`);
      }
    }

    return newlyEarnedBadges;
  }

  private getWeekKey(date: Date): string {
    const year = date.getFullYear();
    const week = this.getWeekNumber(date);
    return `${year}-W${week}`;
  }

  private getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }

  // Calculate progress for each badge
  async getBadgesWithProgress(userId: string) {
    const allBadges = await this.getAllBadges();
    const userBadges = await this.getUserBadges(userId);
    const earnedBadgeIds = new Set(userBadges.map(ub => ub.badge_id));

    const badgesWithProgress = await Promise.all(
      allBadges.map(async (badge) => {
        const isEarned = earnedBadgeIds.has(badge.id);
        let progress = 0;
        let currentValue = 0;
        let targetValue = badge.criteria_value || 0;

        if (!isEarned) {
          if (badge.criteria_type === 'workout_count') {
            currentValue = await this.prisma.workouts.count({
              where: { user_id: userId },
            });
            targetValue = badge.criteria_value || 0;
            progress = Math.min((currentValue / targetValue) * 100, 100);
          }

          if (badge.criteria_type === 'streak_days') {
            const user = await this.prisma.users.findUnique({
              where: { id: userId },
              select: { longest_streak: true },
            });
            currentValue = user?.longest_streak || 0;
            targetValue = badge.criteria_value || 0;
            progress = Math.min((currentValue / targetValue) * 100, 100);
          }

          if (badge.criteria_type === 'weekly_consistency') {
            const requiredWeeks = badge.criteria_value || 4;
            const minWorkoutsPerWeek = badge.name === 'Consistency King' ? 4 : 3;
            
            const weeksAgo = new Date();
            weeksAgo.setDate(weeksAgo.getDate() - requiredWeeks * 7);

            const workouts = await this.prisma.workouts.findMany({
              where: {
                user_id: userId,
                date: { gte: weeksAgo },
              },
              select: { date: true },
              orderBy: { date: 'asc' },
            });

            const weekCounts = new Map();
            workouts.forEach(w => {
              const weekKey = this.getWeekKey(new Date(w.date));
              weekCounts.set(weekKey, (weekCounts.get(weekKey) || 0) + 1);
            });

            let consecutiveWeeks = 0;
            let maxConsecutiveWeeks = 0;
            const sortedWeeks = Array.from(weekCounts.keys()).sort();
            
            sortedWeeks.forEach((weekKey) => {
              const count = weekCounts.get(weekKey) || 0;
              
              if (count >= minWorkoutsPerWeek) {
                consecutiveWeeks++;
                maxConsecutiveWeeks = Math.max(maxConsecutiveWeeks, consecutiveWeeks);
              } else {
                consecutiveWeeks = 0;
              }
            });

            currentValue = maxConsecutiveWeeks;
            targetValue = requiredWeeks;
            progress = Math.min((currentValue / targetValue) * 100, 100);
          }

          if (badge.criteria_type === 'pr_count') {
            currentValue = await this.prisma.personal_records.count({
              where: { user_id: userId },
            });
            targetValue = badge.criteria_value || 0;
            progress = Math.min((currentValue / targetValue) * 100, 100);
          }

          if (badge.criteria_type === 'weight_milestone') {
            const prs = await this.prisma.personal_records.findMany({
              where: { user_id: userId },
              select: { value: true },
            });
            const maxWeight = Math.max(...prs.map(pr => pr.value || 0), 0);
            currentValue = maxWeight;
            targetValue = badge.criteria_value || 0;
            progress = Math.min((currentValue / targetValue) * 100, 100);
          }

          if (badge.criteria_type === 'cardio_distance') {
            // Get all cardio exercises from exercise_library
            const cardioExercises = await this.prisma.exercise_library.findMany({
              where: { type: 'CARDIO' },
              select: { name: true },
            });
            const cardioExerciseNames = cardioExercises.map(e => e.name);

            // Get all exercises that match cardio names
            const exercises = await this.prisma.exercises.findMany({
              where: { 
                workout: { user_id: userId },
                exercise_name: { in: cardioExerciseNames },
              },
              select: {
                sets: true,
              },
            });

            let totalDistance = 0;
            exercises.forEach(ex => {
              if (ex.sets && typeof ex.sets === 'object') {
                const sets = ex.sets as any;
                if (Array.isArray(sets)) {
                  sets.forEach((set: any) => {
                    totalDistance += parseFloat(set.distance_km || 0);
                  });
                }
              }
            });

            currentValue = totalDistance;
            targetValue = badge.criteria_value || 0;
            progress = Math.min((currentValue / targetValue) * 100, 100);
          }

          if (badge.criteria_type === 'cardio_time') {
            // Get all cardio exercises from exercise_library
            const cardioExercises = await this.prisma.exercise_library.findMany({
              where: { type: 'CARDIO' },
              select: { name: true },
            });
            const cardioExerciseNames = cardioExercises.map(e => e.name);

            // Get all exercises that match cardio names
            const exercises = await this.prisma.exercises.findMany({
              where: { 
                workout: { user_id: userId },
                exercise_name: { in: cardioExerciseNames },
              },
              select: {
                sets: true,
              },
            });

            let totalMinutes = 0;
            exercises.forEach(ex => {
              if (ex.sets && typeof ex.sets === 'object') {
                const sets = ex.sets as any;
                if (Array.isArray(sets)) {
                  sets.forEach((set: any) => {
                    totalMinutes += parseFloat(set.duration_seconds || 0) / 60;
                  });
                }
              }
            });

            currentValue = Math.round(totalMinutes);
            targetValue = badge.criteria_value || 0;
            progress = Math.min((currentValue / targetValue) * 100, 100);
          }

          if (badge.criteria_type === 'flexibility_time') {
            // Get all stretching exercises from exercise_library
            const stretchingExercises = await this.prisma.exercise_library.findMany({
              where: { type: 'STRETCHING' },
              select: { name: true },
            });
            const stretchingExerciseNames = stretchingExercises.map(e => e.name);

            // Get all exercises that match stretching names
            const exercises = await this.prisma.exercises.findMany({
              where: { 
                workout: { user_id: userId },
                exercise_name: { in: stretchingExerciseNames },
              },
              select: {
                sets: true,
              },
            });

            let totalMinutes = 0;
            exercises.forEach(ex => {
              if (ex.sets && typeof ex.sets === 'object') {
                const sets = ex.sets as any;
                if (Array.isArray(sets)) {
                  sets.forEach((set: any) => {
                    const duration = parseFloat(set.duration_seconds || 0);
                    const hold = parseFloat(set.hold_seconds || 0);
                    totalMinutes += (duration + hold) / 60;
                  });
                }
              }
            });

            currentValue = Math.round(totalMinutes);
            targetValue = badge.criteria_value || 0;
            progress = Math.min((currentValue / targetValue) * 100, 100);
          }
        } else {
          progress = 100;
          currentValue = targetValue;
        }

        return {
          ...badge,
          isEarned,
          progress: Math.round(progress),
          currentValue,
          targetValue,
        };
      })
    );

    return badgesWithProgress;
  }
}
