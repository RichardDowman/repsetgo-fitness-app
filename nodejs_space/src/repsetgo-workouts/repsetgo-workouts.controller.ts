import { Controller, Get, Param, Query, UseGuards, Request, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { RepsetgoWorkoutsService } from './repsetgo-workouts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('RepSetGo Workouts')
@Controller('repsetgo-workouts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RepsetgoWorkoutsController {
  private readonly logger = new Logger(RepsetgoWorkoutsController.name);

  constructor(private readonly workoutsService: RepsetgoWorkoutsService) {}

  @Get()
  @ApiOperation({ summary: 'Get RepSetGo pre-built workouts' })
  @ApiQuery({ name: 'difficulty', required: false })
  @ApiQuery({ name: 'tags', required: false })
  @ApiResponse({ status: 200, description: 'Workouts retrieved successfully' })
  async findAll(
    @Query('difficulty') difficulty?: string,
    @Query('tags') tags?: string,
  ) {
    const tagArray = tags ? tags.split(',') : [];
    this.logger.log(`Finding all workouts with filters: difficulty=${difficulty}, tags=${tagArray.join(',')}`);
    const workouts = await this.workoutsService.findAll({ difficulty, tags: tagArray });
    this.logger.log(`Found ${workouts.length} workouts`);
    return workouts;
  }

  @Get('for-me')
  @ApiOperation({ summary: 'Get workouts tailored for current user' })
  @ApiResponse({ status: 200, description: 'Personalized workouts retrieved' })
  async findForMe(@Request() req: any) {
    const userId = req.user.sub || req.user.id;
    this.logger.log(`Finding personalized workouts for user: ${userId}`);
    const workouts = await this.workoutsService.findForUser(userId);
    this.logger.log(`Found ${workouts.length} personalized workouts for user ${userId}`);
    return workouts;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific RepSetGo workout' })
  @ApiResponse({ status: 200, description: 'Workout retrieved successfully' })
  async findOne(@Param('id') id: string) {
    return this.workoutsService.findOne(id);
  }
}
