import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { PersonalRecordsService } from './personal-records.service';

@ApiTags('personal-records')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('personal-records')
export class PersonalRecordsController {
  constructor(private personalRecordsService: PersonalRecordsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user personal records' })
  @ApiQuery({ name: 'exerciseName', required: false })
  async getPersonalRecords(
    @GetUser('userId') userId: string,
    @Query('exerciseName') exerciseName?: string,
  ) {
    return this.personalRecordsService.getPersonalRecords(userId, exerciseName);
  }

  @Get('exercise-history')
  @ApiOperation({ summary: 'Get exercise progression history' })
  @ApiQuery({ name: 'exerciseName', required: true })
  async getExerciseHistory(
    @GetUser('userId') userId: string,
    @Query('exerciseName') exerciseName: string,
  ) {
    return this.personalRecordsService.getExerciseHistory(userId, exerciseName);
  }

  @Get('exercise/:exerciseName')
  @ApiOperation({ summary: 'Get exercise progression history (by path param)' })
  async getExerciseHistoryByName(
    @GetUser('userId') userId: string,
    @Param('exerciseName') exerciseName: string,
  ) {
    return this.personalRecordsService.getExerciseHistory(userId, decodeURIComponent(exerciseName));
  }
}
