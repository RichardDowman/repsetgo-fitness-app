import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProgressService } from './progress.service';
import { CreateProgressDto } from './dto/create-progress.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Progress')
@Controller('progress')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post('weight')
  @ApiOperation({ summary: 'Log body weight' })
  @ApiResponse({ status: 201, description: 'Weight entry created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createWeightEntry(@Request() req: any, @Body() createProgressDto: CreateProgressDto) {
    return this.progressService.createWeightEntry(req.user.userId, createProgressDto);
  }

  @Get('weight')
  @ApiOperation({ summary: 'Get weight progress' })
  @ApiResponse({ status: 200, description: 'Weight progress retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getWeightProgress(@Request() req: any) {
    return this.progressService.getWeightProgress(req.user.userId);
  }
}
