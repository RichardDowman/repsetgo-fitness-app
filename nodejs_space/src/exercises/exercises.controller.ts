import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ExercisesService } from './exercises.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('exercises')
@UseGuards(JwtAuthGuard)
export class ExercisesController {
  constructor(private readonly exercisesService: ExercisesService) {}

  @Get()
  async getAllExercises(@Query('type') type?: string) {
    return this.exercisesService.getAllExercises(type);
  }

  @Get('search')
  async searchExercises(
    @Query('query') query: string,
    @Query('type') type?: string,
  ) {
    return this.exercisesService.searchExercises(query, type);
  }

  @Get('by-muscle-group')
  async getExercisesByMuscleGroup(@Query('muscle_group') muscleGroup: string) {
    return this.exercisesService.getExercisesByMuscleGroup(muscleGroup);
  }
}
