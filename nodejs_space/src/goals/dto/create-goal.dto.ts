import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsDateString, IsObject } from 'class-validator';

export class CreateGoalDto {
  @ApiProperty({ example: 'workout_frequency', description: 'workout_frequency, distance_time, weight_target, streak, custom' })
  @IsString()
  type: string;

  @ApiProperty({ example: 'Complete 3 workouts per week' })
  @IsString()
  title: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 3 })
  @IsNumber()
  target_value: number;

  @ApiProperty({ required: false, example: 'workouts' })
  @IsString()
  @IsOptional()
  unit?: string;

  @ApiProperty({ required: false, example: '2025-12-27' })
  @IsDateString()
  @IsOptional()
  start_date?: string;

  @ApiProperty({ required: false, example: '2026-01-27' })
  @IsDateString()
  @IsOptional()
  end_date?: string;

  @ApiProperty({ required: false, example: { exerciseName: 'Barbell Bench Press' } })
  @IsObject()
  @IsOptional()
  metadata?: any;
}
