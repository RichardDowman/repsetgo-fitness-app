import { IsNumber, IsNotEmpty, IsDateString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProgressDto {
  @ApiProperty({ example: 75.5 })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  weight: number;

  @ApiProperty({ example: '2025-12-24T10:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  date: string;
}
