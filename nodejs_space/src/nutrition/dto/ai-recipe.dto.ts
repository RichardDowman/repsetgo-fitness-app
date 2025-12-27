import { IsNumber, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class TargetNutritionDto {
  @ApiProperty({ example: 500 })
  @IsNumber()
  calories: number;

  @ApiPropertyOptional({ example: 30 })
  @IsNumber()
  @IsOptional()
  protein?: number;

  @ApiPropertyOptional({ example: 50 })
  @IsNumber()
  @IsOptional()
  carbs?: number;

  @ApiPropertyOptional({ example: 15 })
  @IsNumber()
  @IsOptional()
  fats?: number;
}

export class AiRecipeDto {
  @ApiProperty({ description: 'Target nutrition values' })
  @ValidateNested()
  @Type(() => TargetNutritionDto)
  targetNutrition: TargetNutritionDto;

  @ApiPropertyOptional({
    description: 'Dietary preferences',
    example: ['vegan', 'high-protein'],
  })
  @IsArray()
  @IsOptional()
  dietaryPreferences?: string[];

  @ApiPropertyOptional({
    description: 'Specific ingredients to include',
    example: ['chicken', 'broccoli'],
  })
  @IsArray()
  @IsOptional()
  ingredients?: string[];
}
