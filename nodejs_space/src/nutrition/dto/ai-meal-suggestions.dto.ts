import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AiMealSuggestionsDto {
  @ApiProperty({ example: 'lunch' })
  @IsString()
  mealType: string;

  @ApiPropertyOptional({ type: [String], example: ['High-Protein', 'Gluten-Free'] })
  @IsOptional()
  @IsArray()
  dietaryPreferences?: string[];

  @ApiPropertyOptional({ type: [String], example: ['Salmon', 'Brown Rice', 'Broccoli'] })
  @IsOptional()
  @IsArray()
  preferredFoods?: string[];

  @ApiPropertyOptional({ type: [String], example: ['Shellfish', 'Peanuts'] })
  @IsOptional()
  @IsArray()
  dislikedFoods?: string[];
}
