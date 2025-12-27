import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateGoalDto {
  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  current_value?: number;

  @ApiProperty({ required: false, example: 'active' })
  @IsString()
  @IsOptional()
  status?: string;
}
