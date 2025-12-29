import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { VideosService } from './videos.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Videos')
@Controller('videos')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Get()
  @ApiOperation({ summary: 'Get all PT videos with optional filtering' })
  @ApiQuery({ name: 'tag', required: false, description: 'Filter by tag (e.g., chest, legs, barbell, dumbbell)' })
  @ApiQuery({ name: 'skill_level', required: false, description: 'Filter by skill level (beginner, intermediate, advanced)' })
  @ApiQuery({ name: 'search', required: false, description: 'Search in title and description' })
  @ApiResponse({ status: 200, description: 'Videos retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(
    @Query('tag') tag?: string,
    @Query('skill_level') skillLevel?: string,
    @Query('search') search?: string,
  ) {
    return this.videosService.findAll({ tag, skillLevel, search });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific video' })
  @ApiResponse({ status: 200, description: 'Video retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findOne(@Param('id') id: string) {
    return this.videosService.findOne(id);
  }
}
