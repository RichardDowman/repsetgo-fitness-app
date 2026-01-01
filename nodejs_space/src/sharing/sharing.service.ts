import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BadgesService } from '../badges/badges.service';

@Injectable()
export class SharingService {
  private readonly logger = new Logger(SharingService.name);

  constructor(
    private prisma: PrismaService,
    private badgesService: BadgesService,
  ) {}

  /**
   * Track a share event
   */
  async trackShare(userId: string, shareType: string, contentId: string | null, platform: string) {
    this.logger.log(`User ${userId} shared ${shareType} on ${platform}`);

    const isSocial = ['instagram', 'twitter', 'facebook'].includes(platform.toLowerCase());

    const share = await this.prisma.user_shares.create({
      data: {
        user_id: userId,
        share_type: shareType,
        content_id: contentId,
        platform,
        is_social: isSocial,
      },
    });

    // If social media share, check for badge eligibility
    if (isSocial) {
      await this.checkSharingBadges(userId);
    }

    return share;
  }

  /**
   * Check and award sharing badges
   */
  private async checkSharingBadges(userId: string) {
    const socialShareCount = await this.prisma.user_shares.count({
      where: {
        user_id: userId,
        is_social: true,
      },
    });

    this.logger.log(`User ${userId} has ${socialShareCount} social shares`);

    const badgeMilestones = [
      { count: 1, badgeId: 'badge_first_share' },
      { count: 10, badgeId: 'badge_social_butterfly' },
      { count: 50, badgeId: 'badge_influencer' },
      { count: 100, badgeId: 'badge_viral' },
      { count: 250, badgeId: 'badge_brand_ambassador' },
    ];

    for (const milestone of badgeMilestones) {
      if (socialShareCount >= milestone.count) {
        // Check if user already has this badge
        const existingBadge = await this.prisma.user_badges.findFirst({
          where: {
            user_id: userId,
            badge_id: milestone.badgeId,
          },
        });

        if (!existingBadge) {
          // Award badge directly
          await this.prisma.user_badges.create({
            data: {
              user_id: userId,
              badge_id: milestone.badgeId,
              seen: false,
            },
          });
          this.logger.log(`Awarded ${milestone.badgeId} to user ${userId}`);
        }
      }
    }
  }

  /**
   * Get user's sharing stats
   */
  async getUserStats(userId: string) {
    const [totalShares, socialShares, platformBreakdown, typeBreakdown] = await Promise.all([
      this.prisma.user_shares.count({ where: { user_id: userId } }),
      this.prisma.user_shares.count({ where: { user_id: userId, is_social: true } }),
      this.prisma.user_shares.groupBy({
        by: ['platform'],
        where: { user_id: userId },
        _count: true,
      }),
      this.prisma.user_shares.groupBy({
        by: ['share_type'],
        where: { user_id: userId },
        _count: true,
      }),
    ]);

    return {
      total_shares: totalShares,
      social_shares: socialShares,
      by_platform: platformBreakdown.map((item) => ({
        platform: item.platform,
        count: item._count,
      })),
      by_type: typeBreakdown.map((item) => ({
        type: item.share_type,
        count: item._count,
      })),
    };
  }

  /**
   * Admin Analytics: Global sharing stats
   */
  async getGlobalStats(startDate?: Date, endDate?: Date) {
    const whereClause: any = {};
    if (startDate || endDate) {
      whereClause.created_at = {};
      if (startDate) whereClause.created_at.gte = startDate;
      if (endDate) whereClause.created_at.lte = endDate;
    }

    const [
      totalShares,
      socialShares,
      platformBreakdown,
      typeBreakdown,
      topSharers,
      recentShares,
    ] = await Promise.all([
      this.prisma.user_shares.count({ where: whereClause }),
      this.prisma.user_shares.count({ where: { ...whereClause, is_social: true } }),
      this.prisma.user_shares.groupBy({
        by: ['platform'],
        where: whereClause,
        _count: true,
        orderBy: { _count: { platform: 'desc' } },
      }),
      this.prisma.user_shares.groupBy({
        by: ['share_type'],
        where: whereClause,
        _count: true,
        orderBy: { _count: { share_type: 'desc' } },
      }),
      this.prisma.user_shares.groupBy({
        by: ['user_id'],
        where: whereClause,
        _count: true,
        orderBy: { _count: { user_id: 'desc' } },
        take: 10,
      }),
      this.prisma.user_shares.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
        take: 20,
      }),
    ]);

    // Get user names for top sharers
    const topSharersWithNames = await Promise.all(
      topSharers.map(async (sharer) => {
        const user = await this.prisma.users.findUnique({
          where: { id: sharer.user_id },
          select: { name: true, email: true },
        });
        return {
          user_id: sharer.user_id,
          user_name: user?.name || 'Unknown',
          user_email: user?.email || '',
          share_count: sharer._count,
        };
      }),
    );

    return {
      total_shares: totalShares,
      social_shares: socialShares,
      non_social_shares: totalShares - socialShares,
      social_percentage: totalShares > 0 ? ((socialShares / totalShares) * 100).toFixed(2) : '0.00',
      by_platform: platformBreakdown.map((item) => ({
        platform: item.platform,
        count: item._count,
        percentage: ((item._count / totalShares) * 100).toFixed(2),
      })),
      by_type: typeBreakdown.map((item) => ({
        type: item.share_type,
        count: item._count,
        percentage: ((item._count / totalShares) * 100).toFixed(2),
      })),
      top_sharers: topSharersWithNames,
      recent_shares: recentShares.map((share) => ({
        id: share.id,
        user_name: share.user.name,
        user_email: share.user.email,
        share_type: share.share_type,
        platform: share.platform,
        is_social: share.is_social,
        created_at: share.created_at,
      })),
    };
  }

  /**
   * Admin Analytics: Daily sharing trends
   */
  async getDailyTrends(days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const shares = await this.prisma.user_shares.findMany({
      where: {
        created_at: {
          gte: startDate,
        },
      },
      select: {
        created_at: true,
        is_social: true,
      },
    });

    // Group by date
    const dailyData: Record<string, { total: number; social: number }> = {};

    shares.forEach((share) => {
      const date = share.created_at.toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = { total: 0, social: 0 };
      }
      dailyData[date].total++;
      if (share.is_social) {
        dailyData[date].social++;
      }
    });

    return Object.entries(dailyData)
      .map(([date, data]) => ({
        date,
        total_shares: data.total,
        social_shares: data.social,
        non_social_shares: data.total - data.social,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
}
