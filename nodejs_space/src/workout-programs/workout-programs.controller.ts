import { Controller, Get, Post, Body, Param, UseGuards, Query, Patch, Delete } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { WorkoutProgramsService } from './workout-programs.service';

@ApiTags('workout-programs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workout-programs')
export class WorkoutProgramsController {
  constructor(private workoutProgramsService: WorkoutProgramsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all workout programs' })
  async findAll(
    @Query('difficulty') difficulty?: string,
    @Query('goal') goal?: string,
  ) {
    return this.workoutProgramsService.findAll(difficulty, goal);
  }

  @Get('user')
  @ApiOperation({ summary: 'Get user enrolled programs' })
  async getUserPrograms(@GetUser('sub') userId: string) {
    return this.workoutProgramsService.getUserPrograms(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get program details' })
  async findOne(@Param('id') id: string) {
    return this.workoutProgramsService.findOne(id);
  }

  @Post(':id/enroll')
  @ApiOperation({ summary: 'Enroll in a program' })
  async enroll(
    @GetUser('sub') userId: string,
    @Param('id') programId: string,
  ) {
    return this.workoutProgramsService.enrollUser(userId, programId);
  }

  @Patch('assignment/:id/progress')
  @ApiOperation({ summary: 'Update program progress' })
  async updateProgress(
    @GetUser('sub') userId: string,
    @Param('id') assignmentId: string,
    @Body() body: { week: number; day: number },
  ) {
    return this.workoutProgramsService.updateProgress(assignmentId, userId, body.week, body.day);
  }

  @Post('assignment/:id/complete')
  @ApiOperation({ summary: 'Mark program as completed' })
  async complete(
    @GetUser('sub') userId: string,
    @Param('id') assignmentId: string,
  ) {
    return this.workoutProgramsService.completeProgram(assignmentId, userId);
  }

  @Delete('assignment/:id')
  @ApiOperation({ summary: 'Exit/delete program assignment' })
  async exitProgram(
    @GetUser('sub') userId: string,
    @Param('id') assignmentId: string,
  ) {
    return this.workoutProgramsService.exitProgram(assignmentId, userId);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start program with strength assessment' })
  async startWithAssessment(
    @GetUser('sub') userId: string,
    @Param('id') programId: string,
    @Body() assessmentData: {
      squat_max: number;
      bench_max: number;
      deadlift_max: number;
      ohp_max: number;
    },
  ) {
    console.log('🔍 startWithAssessment - userId:', userId, 'programId:', programId, 'assessmentData:', assessmentData);
    if (!userId) {
      throw new Error('User ID is required but was undefined. Check JWT token.');
    }
    return this.workoutProgramsService.startProgramWithAssessment(userId, programId, assessmentData);
  }

  @Get('my-program/today')
  @ApiOperation({ summary: 'Get today\'s workout with pre-filled weights' })
  async getTodaysWorkout(@GetUser('sub') userId: string) {
    return this.workoutProgramsService.getTodaysWorkout(userId);
  }

  @Get('my-program/week/:weekNumber')
  @ApiOperation({ summary: 'Get all workouts for a specific week' })
  async getWeekWorkouts(
    @GetUser('sub') userId: string,
    @Param('weekNumber') weekNumber: string,
  ) {
    return this.workoutProgramsService.getWorkoutForWeek(userId, parseInt(weekNumber));
  }
}
