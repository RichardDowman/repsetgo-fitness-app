import { IsArray, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateMealPlanDto {
  @ApiPropertyOptional({
    description: 'Dietary preferences',
    example: ['vegetarian', 'gluten-free'],
  })
  @IsArray()
  @IsOptional()
  dietaryPreferences?: string[];

  @ApiPropertyOptional({
    description: 'Number of meals per day',
    example: 3,
    minimum: 2,
    maximum: 6,
  })
  @IsNumber()
  @Min(2)
  @Max(6)
  @IsOptional()
  mealsPerDay?: number;
}

export class GenerateGroceryListDto {
  @ApiPropertyOptional({
    description: 'Meal plan object',
    example: { monday: [], tuesday: [] },
  })
  mealPlan: any;

  @ApiPropertyOptional({
    description: 'Number of servings',
    example: 1,
    minimum: 1,
    maximum: 10,
  })
  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  servings?: number;
}
