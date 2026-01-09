import { IsString, IsInt, Min, Max, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class FoodPreferenceItem {
  @ApiProperty({ example: 'Salmon' })
  @IsString()
  foodItem: string;

  @ApiProperty({ example: 'protein', description: 'protein, carb, vegetable, fat, other' })
  @IsString()
  category: string;

  @ApiProperty({ example: 1, description: '-1 = dislike, 0 = neutral, 1 = preferred' })
  @IsInt()
  @Min(-1)
  @Max(1)
  preference: number;
}

export class SetFoodPreferencesDto {
  @ApiProperty({ type: [FoodPreferenceItem] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FoodPreferenceItem)
  preferences: FoodPreferenceItem[];
}
