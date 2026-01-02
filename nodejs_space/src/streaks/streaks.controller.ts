import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { StreaksService } from './streaks.service';

@ApiTags('streaks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('streaks')
export class StreaksController {
  constructor(private streaksService: StreaksService) {}

  @Get()
  @ApiOperation({ summary: 'Get all user streaks' })
  async getUserStreaks(@GetUser('userId') userId: string) {
    return this.streaksService.getUserStreaks(userId);
  }

  @Get('top')
  @ApiOperation({ summary: 'Get top active streaks' })
  @ApiQuery({ name: 'limit', required: false })
  async getTopStreaks(
    @GetUser('userId') userId: string,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 3;
    return this.streaksService.getTopStreaks(userId, limitNum);
  }

  @Post('update')
  @ApiOperation({ summary: 'Update streaks after workout' })
  async updateStreaks(@GetUser('userId') userId: string) {
    await this.streaksService.updateStreaksAfterWorkout(userId);
    return { message: 'Streaks updated' };
  }

  @Get('weekly')
  @ApiOperation({ summary: 'Get weekly streak info with smart messages' })
  async getWeeklyStreak(@GetUser('userId') userId: string) {
    return this.streaksService.getWeeklyStreakInfo(userId);
  }
}
