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
        // Count weeks with 3+ workouts
        const fourWeeksAgo = new Date();
        fourWeeksAgo.setDate(fourWeeksAgo.getDate() - (badge.criteria_value || 4) * 7);

        const workouts = await this.prisma.workouts.findMany({
          where: {
            user_id: userId,
            date: { gte: fourWeeksAgo },
          },
          select: { date: true },
        });

        // Group workouts by week
        const weekCounts = new Map();
        workouts.forEach(w => {
          const weekKey = this.getWeekKey(new Date(w.date));
          weekCounts.set(weekKey, (weekCounts.get(weekKey) || 0) + 1);
        });

        const consistentWeeks = Array.from(weekCounts.values()).filter(count => count >= 3).length;
        shouldAward = consistentWeeks >= (badge.criteria_value || 0);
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
}
