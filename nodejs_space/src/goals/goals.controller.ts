import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { GoalsService } from './goals.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';

@ApiTags('goals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('goals')
export class GoalsController {
  constructor(private goalsService: GoalsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new goal' })
  async create(
    @GetUser('userId') userId: string,
    @Body() createDto: CreateGoalDto,
  ) {
    return this.goalsService.create(userId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all goals' })
  @ApiQuery({ name: 'status', required: false })
  async findAll(
    @GetUser('userId') userId: string,
    @Query('status') status?: string,
  ) {
    return this.goalsService.findAll(userId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get goal by ID' })
  async findOne(
    @Param('id') id: string,
    @GetUser('userId') userId: string,
  ) {
    return this.goalsService.findOne(id, userId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update goal' })
  async update(
    @Param('id') id: string,
    @GetUser('userId') userId: string,
    @Body() updateDto: UpdateGoalDto,
  ) {
    return this.goalsService.update(id, userId, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete goal' })
  async delete(
    @Param('id') id: string,
    @GetUser('userId') userId: string,
  ) {
    return this.goalsService.delete(id, userId);
  }

  @Post('update-progress')
  @ApiOperation({ summary: 'Update progress for all active goals' })
  async updateProgress(@GetUser('userId') userId: string) {
    await this.goalsService.updateGoalProgress(userId);
    return { message: 'Goal progress updated' };
  }

  @Post(':id/log-progress')
  @ApiOperation({ summary: 'Manually log progress for a goal' })
  async logProgress(
    @Param('id') id: string,
    @GetUser('userId') userId: string,
    @Body() body: { progress: number; notes?: string },
  ) {
    return this.goalsService.logManualProgress(id, userId, body.progress, body.notes);
  }

  @Get('suggestions/smart')
  @ApiOperation({ summary: 'Get smart goal suggestions based on workout history' })
  async getSuggestions(@GetUser('userId') userId: string) {
    return this.goalsService.getSmartSuggestions(userId);
  }

  @Get('templates/list')
  @ApiOperation({ summary: 'Get goal templates' })
  async getTemplates() {
    return this.goalsService.getGoalTemplates();
  }

  @Get('notifications/approaching')
  @ApiOperation({ summary: 'Get goals approaching deadline' })
  async getApproachingDeadlines(@GetUser('userId') userId: string) {
    return this.goalsService.getGoalsApproachingDeadline(userId);
  }

}
