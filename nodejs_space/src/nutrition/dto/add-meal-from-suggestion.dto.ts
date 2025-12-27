import { IsString, IsNumber, IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class FoodItemDto {
  @ApiPropertyOptional({ example: 'food-id-123' })
  @IsString()
  @IsOptional()
  foodId?: string;

  @ApiProperty({ example: 'Grilled Chicken' })
  @IsString()
  foodName: string;

  @ApiProperty({ example: 150, description: 'Serving size in grams' })
  @IsNumber()
  servingSize: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  servings: number;

  @ApiProperty({ example: 165 })
  @IsNumber()
  calories: number;

  @ApiProperty({ example: 31 })
  @IsNumber()
  protein: number;

  @ApiProperty({ example: 0 })
  @IsNumber()
  carbs: number;

  @ApiProperty({ example: 3.6 })
  @IsNumber()
  fats: number;
}

export class AddMealFromSuggestionDto {
  @ApiProperty({ example: 'lunch' })
  @IsString()
  mealType: string;

  @ApiProperty({ example: 'Grilled Chicken Salad' })
  @IsString()
  mealName: string;

  @ApiPropertyOptional({ example: 'Healthy lunch option' })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({ description: 'List of food items', type: [FoodItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FoodItemDto)
  foods: FoodItemDto[];
}
