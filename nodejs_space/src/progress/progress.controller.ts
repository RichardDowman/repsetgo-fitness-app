import { Controller, Post, Get, Delete, Body, UseGuards, Request, Param, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProgressService } from './progress.service';
import { CreateProgressDto } from './dto/create-progress.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Progress')
@Controller('progress')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post()
  @ApiOperation({ summary: 'Log body weight' })
  @ApiResponse({ status: 201, description: 'Weight entry created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createWeightEntry(@Request() req: any, @Body() createProgressDto: CreateProgressDto) {
    return this.progressService.createWeightEntry(req.user.userId, createProgressDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get weight progress' })
  @ApiResponse({ status: 200, description: 'Weight progress retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getWeightProgress(@Request() req: any) {
    return this.progressService.getWeightProgress(req.user.userId);
  }

  @Post('upload-photo')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload progress photo' })
  @ApiResponse({ status: 200, description: 'Progress photo uploaded successfully' })
  async uploadProgressPhoto(
    @Request() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Body('measurementId') measurementId: string,
  ) {
    return this.progressService.uploadProgressPhoto(req.user.userId, measurementId, file);
  }

  @Get('photos/:measurementId')
  @ApiOperation({ summary: 'Get progress photos for a measurement' })
  @ApiResponse({ status: 200, description: 'Progress photos retrieved successfully' })
  async getProgressPhotos(@Request() req: any, @Param('measurementId') measurementId: string) {
    return this.progressService.getProgressPhotos(req.user.userId, measurementId);
  }

  @Delete('photos/:photoId')
  @ApiOperation({ summary: 'Delete progress photo' })
  @ApiResponse({ status: 200, description: 'Progress photo deleted successfully' })
  async deleteProgressPhoto(@Request() req: any, @Param('photoId') photoId: string) {
    await this.progressService.deleteProgressPhoto(req.user.userId, photoId);
    return { message: 'Progress photo deleted successfully' };
  }
}
