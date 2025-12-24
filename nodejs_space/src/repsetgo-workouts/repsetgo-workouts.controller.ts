import { Controller, Get, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { RepsetgoWorkoutsService } from './repsetgo-workouts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('RepSetGo Workouts')
@Controller('repsetgo-workouts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RepsetgoWorkoutsController {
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
    return this.workoutsService.findAll({ difficulty, tags: tagArray });
  }

  @Get('for-me')
  @ApiOperation({ summary: 'Get workouts tailored for current user' })
  @ApiResponse({ status: 200, description: 'Personalized workouts retrieved' })
  async findForMe(@Request() req: any) {
    return this.workoutsService.findForUser({
      skillLevel: req.user.skillLevel,
      tags: req.user.tags,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific RepSetGo workout' })
  @ApiResponse({ status: 200, description: 'Workout retrieved successfully' })
  async findOne(@Param('id') id: string) {
    return this.workoutsService.findOne(id);
  }
}
