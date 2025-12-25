import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { AchievementsService } from './achievements.service';

@ApiTags('achievements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('achievements')
export class AchievementsController {
  constructor(private achievementsService: AchievementsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all available achievements' })
  async getAll() {
    return this.achievementsService.getAllAchievements();
  }

  @Get('user')
  @ApiOperation({ summary: 'Get user unlocked achievements' })
  async getUserAchievements(@GetUser('sub') userId: string) {
    return this.achievementsService.getUserAchievements(userId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get user achievement stats' })
  async getUserStats(@GetUser('sub') userId: string) {
    return this.achievementsService.getUserStats(userId);
  }

  @Post('check')
  @ApiOperation({ summary: 'Check and unlock new achievements' })
  async checkAchievements(@GetUser('sub') userId: string) {
    return this.achievementsService.checkAndUnlockAchievements(userId);
  }
}
