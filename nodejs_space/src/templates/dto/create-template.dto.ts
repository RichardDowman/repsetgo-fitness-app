import { IsString, IsNotEmpty, IsArray, IsOptional, ValidateNested, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class TemplateExerciseDto {
  @ApiProperty({ example: 'Barbell Bench Press' })
  @IsString()
  @IsNotEmpty()
  exerciseName: string;

  @ApiProperty({ example: 3 })
  @IsNumber()
  sets: number;
}

export class CreateTemplateDto {
  @ApiProperty({ example: 'My Chest Day' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Heavy compound chest workout' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ type: [TemplateExerciseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TemplateExerciseDto)
  exercises: TemplateExerciseDto[];
}
