import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsNumber, Min } from 'class-validator';

export class GenerateGroceryListDto {
  @ApiProperty({
    description: 'Array of meal plan days with recipes',
    example: [
      {
        day: 'Monday',
        meals: [
          {
            name: 'Grilled Chicken Salad',
            ingredients: ['chicken breast', 'lettuce', 'tomatoes']
          }
        ]
      }
    ]
  })
  @IsArray()
  mealPlan: any[];

  @ApiProperty({
    description: 'Number of servings to calculate for (optional, default 1)',
    example: 1,
    required: false
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  servings?: number;
}
