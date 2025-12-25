import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateBodyMeasurementDto {
  @ApiProperty({ example: '2025-01-15' })
  @IsDateString()
  date: string;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  weight?: number;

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
  leftArm?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  rightArm?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  leftThigh?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  rightThigh?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  leftCalf?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  rightCalf?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  shoulders?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  neck?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}
