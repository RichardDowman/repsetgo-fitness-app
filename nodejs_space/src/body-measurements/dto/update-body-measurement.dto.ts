import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsNumber, IsDateString, IsString } from 'class-validator';

export class UpdateBodyMeasurementDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  chest?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  waist?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  hips?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  left_arm?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  right_arm?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  left_thigh?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  right_thigh?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  left_calf?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  right_calf?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  shoulders?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  neck?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  body_fat_percentage?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
