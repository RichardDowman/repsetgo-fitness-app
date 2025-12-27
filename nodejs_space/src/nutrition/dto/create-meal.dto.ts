import { IsString, IsDateString, IsArray, ValidateNested, IsOptional, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class MealFoodDto {
  @IsString()
  @IsOptional()
  foodId?: string;

  @IsString()
  foodName: string;

  @IsNumber()
  @Min(0)
  servingSize: number; // in grams

  @IsNumber()
  @Min(0)
  servings: number;

  @IsNumber()
  @Min(0)
  calories: number;

  @IsNumber()
  @Min(0)
  protein: number;

  @IsNumber()
  @Min(0)
  carbs: number;

  @IsNumber()
  @Min(0)
  fats: number;
}

export class CreateMealDto {
  @IsString()
  mealType: string; // breakfast, lunch, dinner, snack

  @IsString()
  @IsOptional()
  mealName?: string;

  @IsDateString()
  date: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MealFoodDto)
  foods: MealFoodDto[];
}
