import { IsString, IsArray, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'John Doe' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'beginner' })
  @IsString()
  @IsOptional()
  skill_level?: string;

  @ApiPropertyOptional({ example: 'male' })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiPropertyOptional({ example: ['weight_loss', 'muscle_gain'] })
  @IsArray()
  @IsOptional()
  goals?: string[];

  @ApiPropertyOptional({ example: ['wheelchair'] })
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({ example: 'football' })
  @IsString()
  @IsOptional()
  sport?: string;

  @ApiPropertyOptional({ example: 4 })
  @IsNumber()
  @IsOptional()
  weekly_workout_goal?: number;

  @ApiPropertyOptional({ example: 90 })
  @IsNumber()
  @IsOptional()
  rest_timer_default?: number;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  notifications_enabled?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  onboarding_completed?: boolean;

  @ApiPropertyOptional({ example: 'kg', description: 'Weight unit preference: kg or lbs' })
  @IsString()
  @IsOptional()
  weight_unit?: string;

  @ApiPropertyOptional({ example: 'km', description: 'Distance unit preference: km or miles' })
  @IsString()
  @IsOptional()
  distance_unit?: string;
}
