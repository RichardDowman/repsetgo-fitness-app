import { IsString, IsNotEmpty, IsNumber, IsOptional, IsArray, ValidateNested, IsBoolean, IsDateString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class SetDto {
  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0)
  reps: number;

  @ApiProperty({ example: 50 })
  @IsNumber()
  @Min(0)
  weight: number;
}

class ExerciseDto {
  @ApiProperty({ example: 'Bench Press' })
  @IsString()
  @IsNotEmpty()
  exerciseName: string;

  @ApiProperty({ type: [SetDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SetDto)
  sets: SetDto[];

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isPb?: boolean;
}

export class CreateWorkoutDto {
  @ApiProperty({ example: 'Upper Body Workout' })
  @IsString()
  @IsNotEmpty()
  workoutName: string;

  @ApiProperty({ example: '2025-12-24T10:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ example: 75.5 })
  @IsNumber()
  @Min(0)
  bodyWeight: number;

  @ApiProperty({ example: 60 })
  @IsNumber()
  @Min(0)
  duration: number;

  @ApiPropertyOptional({ example: 'Great workout session' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ type: [ExerciseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExerciseDto)
  exercises: ExerciseDto[];
}
