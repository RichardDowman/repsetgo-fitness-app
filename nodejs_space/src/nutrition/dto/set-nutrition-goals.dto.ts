import { IsInt, IsString, IsOptional, Min } from 'class-validator';

export class SetNutritionGoalsDto {
  @IsInt()
  @Min(0)
  dailyCalories: number;

  @IsInt()
  @Min(0)
  dailyProtein: number;

  @IsInt()
  @Min(0)
  dailyCarbs: number;

  @IsInt()
  @Min(0)
  dailyFats: number;

  @IsString()
  @IsOptional()
  goalType?: string; // cutting, maintain, bulking
}
