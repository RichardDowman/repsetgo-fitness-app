import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { VideosService } from './videos.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PTAdminGuard } from '../auth/guards/pt-admin.guard';
import { BulkUploadDto, BulkMapExercisesDto } from './dto/bulk-upload.dto';

@ApiTags('Videos')
@Controller('videos')
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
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
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a specific video' })
  @ApiResponse({ status: 200, description: 'Video retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findOne(@Param('id') id: string) {
    return this.videosService.findOne(id);
  }

  @Post('bulk-upload')
  @UseGuards(PTAdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[PT Admin Only] Bulk upload videos with minimal required fields' })
  @ApiResponse({ status: 201, description: 'Videos uploaded successfully. Returns video IDs that can be mapped to exercises.' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized - PT admin access required' })
  async bulkUpload(@Body() bulkUploadDto: BulkUploadDto) {
    return this.videosService.bulkUpload(bulkUploadDto);
  }

  @Post('map-exercises')
  @UseGuards(PTAdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[PT Admin Only] Map exercise IDs to video IDs using your Excel sheet data' })
  @ApiResponse({ status: 200, description: 'Exercises mapped to videos successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - invalid exercise or video ID' })
  @ApiResponse({ status: 401, description: 'Unauthorized - PT admin access required' })
  async mapExercises(@Body() bulkMapDto: BulkMapExercisesDto) {
    return this.videosService.mapExercisesToVideos(bulkMapDto);
  }

  @Get('exercises/with-videos')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get list of exercises that have form videos' })
  @ApiResponse({ status: 200, description: 'Exercise-video mappings retrieved successfully' })
  async getExercisesWithVideos() {
    return this.videosService.getExercisesWithVideos();
  }
}
