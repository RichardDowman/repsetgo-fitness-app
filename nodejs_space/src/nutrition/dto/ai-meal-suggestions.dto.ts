import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AiMealSuggestionsDto {
  @ApiProperty({
    description: 'Type of meal',
    example: 'breakfast',
    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
  })
  @IsString()
  mealType: string;

  @ApiPropertyOptional({
    description: 'Dietary preferences',
    example: ['vegetarian', 'gluten-free'],
  })
  @IsArray()
  @IsOptional()
  dietaryPreferences?: string[];
}
