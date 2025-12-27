import { Controller, Get, Post, Body, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { BodyMeasurementsService } from './body-measurements.service';
import { CreateBodyMeasurementDto } from './dto/create-body-measurement.dto';

@ApiTags('body-measurements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('body-measurements')
export class BodyMeasurementsController {
  constructor(private bodyMeasurementsService: BodyMeasurementsService) {}

  @Post()
  @ApiOperation({ summary: 'Create body measurement entry' })
  async create(
    @GetUser('userId') userId: string,
    @Body() createDto: CreateBodyMeasurementDto,
  ) {
    return this.bodyMeasurementsService.create(userId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all body measurements' })
  async findAll(@GetUser('userId') userId: string) {
    return this.bodyMeasurementsService.findAll(userId);
  }

  @Get('progress')
  @ApiOperation({ summary: 'Get progress data for specific measurement' })
  async getProgress(
    @GetUser('userId') userId: string,
    @Query('measurement') measurement: string,
  ) {
    return this.bodyMeasurementsService.getProgressData(userId, measurement);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get specific body measurement' })
  async findOne(@Param('id') id: string, @GetUser('userId') userId: string) {
    return this.bodyMeasurementsService.findOne(id, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete body measurement' })
  async remove(@Param('id') id: string, @GetUser('userId') userId: string) {
    return this.bodyMeasurementsService.remove(id, userId);
  }
}
