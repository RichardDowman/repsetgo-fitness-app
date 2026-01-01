import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { BadgesService } from './badges.service';

@ApiTags('badges')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('badges')
export class BadgesController {
  constructor(private badgesService: BadgesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all available badges' })
  async getAllBadges() {
    return this.badgesService.getAllBadges();
  }

  @Get('all')
  @ApiOperation({ summary: 'Get all available badges (alias)' })
  async getAllBadgesAlias() {
    return this.badgesService.getAllBadges();
  }

  @Get('my-badges')
  @ApiOperation({ summary: 'Get user earned badges' })
  async getMyBadges(@GetUser('userId') userId: string) {
    return this.badgesService.getUserBadges(userId);
  }

  @Get('unseen')
  @ApiOperation({ summary: 'Get unseen badges' })
  async getUnseenBadges(@GetUser('userId') userId: string) {
    return this.badgesService.getUnseenBadges(userId);
  }

  @Post(':userBadgeId/mark-seen')
  @ApiOperation({ summary: 'Mark badge as seen' })
  async markSeen(@Param('userBadgeId') userBadgeId: string) {
    return this.badgesService.markBadgeAsSeen(userBadgeId);
  }

  @Post('mark-all-seen')
  @ApiOperation({ summary: 'Mark all badges as seen' })
  async markAllSeen(@GetUser('userId') userId: string) {
    return this.badgesService.markAllBadgesAsSeen(userId);
  }

  @Post('check-awards')
  @ApiOperation({ summary: 'Check and award new badges' })
  async checkAwards(@GetUser('userId') userId: string) {
    return this.badgesService.checkAndAwardBadges(userId);
  }

  @Get('with-progress')
  @ApiOperation({ summary: 'Get all badges with progress information' })
  async getBadgesWithProgress(@GetUser('userId') userId: string) {
    return this.badgesService.getBadgesWithProgress(userId);
  }
}
