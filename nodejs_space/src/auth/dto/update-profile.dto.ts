import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'beginner' })
  @IsString()
  @IsOptional()
  skillLevel?: string;

  @ApiPropertyOptional({ example: 'male' })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiPropertyOptional({ example: ['weight_loss', 'muscle_gain'] })
  @IsArray()
  @IsOptional()
  goals?: string[];

  @ApiPropertyOptional({ example: ['wheelchair'] })
  @IsArray()
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({ example: 'football' })
  @IsString()
  @IsOptional()
  sport?: string;
}
