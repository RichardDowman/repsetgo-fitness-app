import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, IsUrl, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class VideoDto {
  @ApiProperty({ description: 'Video URL (YouTube, Vimeo, or direct link)' })
  @IsUrl()
  video_url: string;

  @ApiProperty({ description: 'Video title (defaults to video ID if not provided)', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: 'Video description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Thumbnail URL', required: false })
  @IsOptional()
  @IsUrl()
  thumbnail_url?: string;

  @ApiProperty({ description: 'Tags (e.g., chest, barbell)', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: 'Skill levels', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skill_levels?: string[];
}

export class BulkUploadDto {
  @ApiProperty({ description: 'Array of videos to upload', type: [VideoDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VideoDto)
  videos: VideoDto[];
}

export class MapExerciseVideoDto {
  @ApiProperty({ description: 'Exercise ID from exercise_library' })
  @IsString()
  exercise_id: string;

  @ApiProperty({ description: 'Video ID from videos table' })
  @IsString()
  video_id: string;
}

export class BulkMapExercisesDto {
  @ApiProperty({ description: 'Array of exercise-video mappings', type: [MapExerciseVideoDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MapExerciseVideoDto)
  mappings: MapExerciseVideoDto[];
}
