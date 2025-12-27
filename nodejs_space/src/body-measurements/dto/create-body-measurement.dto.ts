import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateBodyMeasurementDto {
  @ApiProperty({ example: '2025-01-15T10:00:00.000Z' })
  @IsDateString()
  date: string;

  @ApiProperty({ required: false, description: 'Weight in kg or lbs' })
  @IsNumber()
  @IsOptional()
  weight?: number;

  @ApiProperty({ required: false, description: 'Height in cm or inches' })
  @IsNumber()
  @IsOptional()
  height?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  chest?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  waist?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  hips?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  left_arm?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  right_arm?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  left_thigh?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  right_thigh?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  left_calf?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  right_calf?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  shoulders?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  neck?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  body_fat_percentage?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
