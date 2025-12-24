import { IsString, IsOptional, IsNumber, IsArray, ValidateNested, IsBoolean, IsDateString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

class SetDto {
  @ApiPropertyOptional({ example: 10 })
  @IsNumber()
  @Min(0)
  reps: number;

  @ApiPropertyOptional({ example: 50 })
  @IsNumber()
  @Min(0)
  weight: number;
}

class ExerciseDto {
  @ApiPropertyOptional({ example: 'Bench Press' })
  @IsString()
  exerciseName: string;

  @ApiPropertyOptional({ type: [SetDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SetDto)
  sets: SetDto[];

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  isPb: boolean;
}

export class UpdateWorkoutDto {
  @ApiPropertyOptional({ example: 'Upper Body Workout' })
  @IsString()
  @IsOptional()
  workoutName?: string;

  @ApiPropertyOptional({ example: '2025-12-24T10:00:00.000Z' })
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiPropertyOptional({ example: 75.5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  bodyWeight?: number;

  @ApiPropertyOptional({ example: 60 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  duration?: number;

  @ApiPropertyOptional({ example: 'Updated notes' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ type: [ExerciseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExerciseDto)
  @IsOptional()
  exercises?: ExerciseDto[];
}
