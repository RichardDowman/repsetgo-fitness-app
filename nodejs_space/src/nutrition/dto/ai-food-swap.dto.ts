import { IsString, IsNumber, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class NutritionDto {
  @ApiProperty({ example: 250 })
  @IsNumber()
  calories: number;

  @ApiProperty({ example: 20 })
  @IsNumber()
  protein: number;

  @ApiProperty({ example: 30 })
  @IsNumber()
  carbs: number;

  @ApiProperty({ example: 10 })
  @IsNumber()
  fats: number;
}

export class AiFoodSwapDto {
  @ApiProperty({ example: 'White rice' })
  @IsString()
  foodName: string;

  @ApiProperty({ description: 'Current food nutrition values' })
  @ValidateNested()
  @Type(() => NutritionDto)
  currentNutrition: NutritionDto;

  @ApiPropertyOptional({ example: 'Looking for lower carb options' })
  @IsString()
  @IsOptional()
  swapReason?: string;
}
