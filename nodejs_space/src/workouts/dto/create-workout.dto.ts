import { IsString, IsNotEmpty, IsNumber, IsOptional, IsArray, ValidateNested, IsBoolean, IsDateString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class SupersetPairDto {
  @ApiProperty({ example: 'Incline Dumbbell Press' })
  @IsString()
  @IsNotEmpty()
  exerciseName: string;

  @ApiProperty({ example: 30 })
  @IsNumber()
  @Min(0)
  weight: number;

  @ApiProperty({ example: 12 })
  @IsNumber()
  @Min(0)
  reps: number;
}

class SetDto {
  // Resistance training fields (optional for CARDIO/STRETCHING)
  @ApiPropertyOptional({ example: 10 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  reps?: number;

  @ApiPropertyOptional({ example: 50 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  weight?: number;

  // Cardio fields (optional for RESISTANCE)
  @ApiPropertyOptional({ example: 300 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  duration?: number;

  @ApiPropertyOptional({ example: 5.5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  distance?: number;

  @ApiPropertyOptional({ example: 10.5 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  speed?: number;

  @ApiPropertyOptional({ example: 5.0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  resistance_or_incline?: number;

  // Stretching fields (optional for others)
  @ApiPropertyOptional({ example: 30 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  hold_time?: number;

  @ApiPropertyOptional({ example: 'standard', enum: ['standard', 'dropset', 'superset'] })
  @IsString()
  @IsOptional()
  setType?: string;

  @ApiPropertyOptional({ example: 'Felt strong on this set' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ example: 'dropset-123456789' })
  @IsString()
  @IsOptional()
  dropsetGroupId?: string;

  @ApiPropertyOptional({ example: 'superset-123456789' })
  @IsString()
  @IsOptional()
  supersetGroupId?: string;

  @ApiPropertyOptional({ type: SupersetPairDto })
  @ValidateNested()
  @Type(() => SupersetPairDto)
  @IsOptional()
  supersetPair?: SupersetPairDto;
}

class ExerciseDto {
  @ApiProperty({ example: 'Bench Press' })
  @IsString()
  @IsNotEmpty()
  exerciseName: string;

  @ApiPropertyOptional({ example: 'RESISTANCE', enum: ['RESISTANCE', 'CARDIO', 'STRETCHING'] })
  @IsString()
  @IsOptional()
  exerciseType?: string;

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
