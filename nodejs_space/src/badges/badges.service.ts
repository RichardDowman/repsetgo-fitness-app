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

  // OPTIMIZED: Calculate progress for each badge with pre-fetched data
  async getBadgesWithProgress(userId: string) {
    // BATCH 1: Basic user data (reduce parallel connections)
    const [allBadges, userBadges, user] = await Promise.all([
      this.getAllBadges(),
      this.getUserBadges(userId),
      this.prisma.users.findUnique({
        where: { id: userId },
        select: { longest_streak: true },
      }),
    ]);

    // BATCH 2: Workout and PR data
    const [workoutCount, prCount, prs, workouts] = await Promise.all([
      this.prisma.workouts.count({ where: { user_id: userId } }),
      this.prisma.personal_records.count({ where: { user_id: userId } }),
      this.prisma.personal_records.findMany({
        where: { user_id: userId },
        select: { value: true },
      }),
      this.prisma.workouts.findMany({
        where: { user_id: userId },
        select: { date: true },
        orderBy: { date: 'asc' },
      }),
    ]);

    // BATCH 3: Exercise library and user exercises
    const [cardioExercises, stretchingExercises, allExercises] = await Promise.all([
      this.prisma.exercise_library.findMany({
        where: { type: 'CARDIO' },
        select: { name: true },
      }),
      this.prisma.exercise_library.findMany({
        where: { type: 'STRETCHING' },
        select: { name: true },
      }),
      this.prisma.exercises.findMany({
        where: { workout: { user_id: userId } },
        select: { exercise_name: true, sets: true },
      }),
    ]);

    const earnedBadgeIds = new Set(userBadges.map(ub => ub.badge_id));
    const cardioExerciseNames = new Set(cardioExercises.map(e => e.name));
    const stretchingExerciseNames = new Set(stretchingExercises.map(e => e.name));

    // Pre-calculate cardio/stretching metrics
    let totalCardioDistance = 0;
    let totalCardioMinutes = 0;
    let totalFlexibilityMinutes = 0;

    allExercises.forEach(ex => {
      const isCardio = cardioExerciseNames.has(ex.exercise_name);
      const isStretching = stretchingExerciseNames.has(ex.exercise_name);
      
      if (ex.sets && typeof ex.sets === 'object') {
        const sets = ex.sets as any;
        if (Array.isArray(sets)) {
          sets.forEach((set: any) => {
            if (isCardio) {
              totalCardioDistance += parseFloat(set.distance_km || 0);
              totalCardioMinutes += parseFloat(set.duration_seconds || 0) / 60;
            }
            if (isStretching) {
              const duration = parseFloat(set.duration_seconds || 0);
              const hold = parseFloat(set.hold_seconds || 0);
              totalFlexibilityMinutes += (duration + hold) / 60;
            }
          });
        }
      }
    });

    const maxWeight = prs.length > 0 ? Math.max(...prs.map(pr => pr.value || 0), 0) : 0;

    // NOW ITERATE THROUGH BADGES WITHOUT ANY DATABASE QUERIES
    const badgesWithProgress = allBadges.map((badge) => {
      const isEarned = earnedBadgeIds.has(badge.id);
      let progress = 0;
      let currentValue = 0;
      let targetValue = badge.criteria_value || 0;

      if (!isEarned) {
        if (badge.criteria_type === 'workout_count') {
          currentValue = workoutCount;
          progress = Math.min((currentValue / targetValue) * 100, 100);
        }

        if (badge.criteria_type === 'streak_days') {
          currentValue = user?.longest_streak || 0;
          progress = Math.min((currentValue / targetValue) * 100, 100);
        }

        if (badge.criteria_type === 'weekly_consistency') {
          const requiredWeeks = badge.criteria_value || 4;
          const minWorkoutsPerWeek = badge.name === 'Consistency King' ? 4 : 3;
          
          const weeksAgo = new Date();
          weeksAgo.setDate(weeksAgo.getDate() - requiredWeeks * 7);

          const recentWorkouts = workouts.filter(w => new Date(w.date) >= weeksAgo);
          const weekCounts = new Map();
          recentWorkouts.forEach(w => {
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
          progress = Math.min((currentValue / targetValue) * 100, 100);
        }

        if (badge.criteria_type === 'pr_count') {
          currentValue = prCount;
          progress = Math.min((currentValue / targetValue) * 100, 100);
        }

        if (badge.criteria_type === 'weight_milestone') {
          currentValue = maxWeight;
          progress = Math.min((currentValue / targetValue) * 100, 100);
        }

        if (badge.criteria_type === 'cardio_distance') {
          currentValue = totalCardioDistance;
          progress = Math.min((currentValue / targetValue) * 100, 100);
        }

        if (badge.criteria_type === 'cardio_time') {
          currentValue = Math.round(totalCardioMinutes);
          progress = Math.min((currentValue / targetValue) * 100, 100);
        }

        if (badge.criteria_type === 'flexibility_time') {
          currentValue = Math.round(totalFlexibilityMinutes);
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
    });

    return badgesWithProgress;
  }
}
