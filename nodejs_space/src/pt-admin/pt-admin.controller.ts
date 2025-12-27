import {
  Controller,
  Post,
  Put,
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
          filename: (req, file, cb) => {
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
    @UploadedFiles() files: { video?: Express.Multer.File[]; thumbnail?: Express.Multer.File[] },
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
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async updateVideo(
    @Param('id') id: string,
    @Body() updateVideoDto: UpdateVideoDto,
    @UploadedFiles() files: { thumbnail?: Express.Multer.File[] },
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
}
