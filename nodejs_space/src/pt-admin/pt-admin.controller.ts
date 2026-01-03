import {
  Controller,
  Post,
  Put,
  Patch,
  Delete,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Request as ExpressRequest } from 'express';
import { PtAdminService } from './pt-admin.service';
import { CreateVideoDto } from './dto/create-video.dto';
import { UpdateVideoDto } from './dto/update-video.dto';
import { JwtAdminGuard } from '../auth/guards/jwt-admin.guard';

@ApiTags('PT Admin')
@Controller('pt-admin')
@UseGuards(JwtAdminGuard)
@ApiBearerAuth()
export class PtAdminController {
  constructor(private readonly ptAdminService: PtAdminService) {}

  @Post('videos')
  @ApiOperation({ summary: 'Upload a new PT video' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Video uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'video', maxCount: 1 },
        { name: 'thumbnail', maxCount: 1 },
      ],
      {
        storage: diskStorage({
          destination: './uploads',
          filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            cb(null, `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`);
          },
        }),
      },
    ),
  )
  async createVideo(
    @Request() req: any,
    @Body() createVideoDto: CreateVideoDto,
    @UploadedFiles() files: { video?: any[]; thumbnail?: any[] },
  ) {
    if (!files.video || !files.thumbnail) {
      throw new BadRequestException('Video and thumbnail files are required');
    }

    return this.ptAdminService.createVideo(
      req.user.adminId,
      createVideoDto,
      files.video[0],
      files.thumbnail[0],
    );
  }

  @Put('videos/:id')
  @ApiOperation({ summary: 'Update a video' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Video updated successfully' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'thumbnail', maxCount: 1 }], {
      storage: diskStorage({
        destination: './uploads',
        filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async updateVideo(
    @Param('id') id: string,
    @Body() updateVideoDto: UpdateVideoDto,
    @UploadedFiles() files: { thumbnail?: any[] },
  ) {
    return this.ptAdminService.updateVideo(id, updateVideoDto, files.thumbnail?.[0]);
  }

  @Get('videos')
  @ApiOperation({ summary: 'Get all PT videos for admin' })
  @ApiResponse({ status: 200, description: 'Videos retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getVideos() {
    return this.ptAdminService.getVideos();
  }

  @Delete('videos/:id')
  @ApiOperation({ summary: 'Delete a video' })
  @ApiResponse({ status: 200, description: 'Video deleted successfully' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async deleteVideo(@Param('id') id: string) {
    return this.ptAdminService.deleteVideo(id);
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUsers() {
    return this.ptAdminService.getUsers();
  }

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard stats' })
  @ApiResponse({ status: 200, description: 'Dashboard stats retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getDashboard() {
    return this.ptAdminService.getDashboard();
  }

  // Exercise Videos Management
  @Get('exercise-videos')
  @ApiOperation({ summary: 'Get all exercises with video status' })
  @ApiResponse({ status: 200, description: 'Exercises retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getExerciseVideos(@Request() req: any) {
    const { type, status, search } = req.query;
    return this.ptAdminService.getExerciseVideos(type, status, search);
  }

  @Patch('exercise-videos/:id/link-video')
  @ApiOperation({ summary: 'Link a YouTube video to an exercise' })
  @ApiResponse({ status: 200, description: 'Video linked successfully' })
  @ApiResponse({ status: 404, description: 'Exercise not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async linkVideoToExercise(@Param('id') id: string, @Body() body: { videoId: string }) {
    return this.ptAdminService.linkVideoToExercise(id, body.videoId);
  }

  @Delete('exercise-videos/:id/remove-video')
  @ApiOperation({ summary: 'Remove video link from exercise' })
  @ApiResponse({ status: 200, description: 'Video link removed successfully' })
  @ApiResponse({ status: 404, description: 'Exercise not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async removeVideoFromExercise(@Param('id') id: string) {
    return this.ptAdminService.removeVideoFromExercise(id);
  }

  @Post('exercise-videos/bulk-import')
  @ApiOperation({ summary: 'Bulk import exercise videos from CSV' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Videos imported successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'file', maxCount: 1 }], {
      storage: diskStorage({
        destination: './uploads',
        filename: (req: ExpressRequest, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `bulk-import-${uniqueSuffix}.csv`);
        },
      }),
    }),
  )
  async bulkImportExerciseVideos(@UploadedFiles() files: { file?: any[] }) {
    if (!files.file) {
      throw new BadRequestException('CSV file is required');
    }
    return this.ptAdminService.bulkImportExerciseVideos(files.file[0]);
  }
}
