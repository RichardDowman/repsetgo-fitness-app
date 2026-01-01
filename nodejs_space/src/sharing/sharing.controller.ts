import { Controller, Post, Get, Body, Req, UseGuards, Query, Logger } from '@nestjs/common';
import { SharingService } from './sharing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('sharing')
export class SharingController {
  private readonly logger = new Logger(SharingController.name);

  constructor(private readonly sharingService: SharingService) {}

  @Post('track')
  @UseGuards(JwtAuthGuard)
  async trackShare(
    @Req() req: any,
    @Body() body: { share_type: string; content_id?: string; platform: string },
  ) {
    this.logger.log(`Tracking share for user ${req.user.userId}`);
    return this.sharingService.trackShare(
      req.user.userId,
      body.share_type,
      body.content_id || null,
      body.platform,
    );
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getUserStats(@Req() req: any) {
    return this.sharingService.getUserStats(req.user.userId);
  }

  @Get('admin/stats')
  @UseGuards(JwtAuthGuard)
  async getGlobalStats(
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return this.sharingService.getGlobalStats(start, end);
  }

  @Get('admin/trends')
  @UseGuards(JwtAuthGuard)
  async getDailyTrends(@Query('days') days?: string) {
    const daysNum = days ? parseInt(days, 10) : 30;
    return this.sharingService.getDailyTrends(daysNum);
  }
}
