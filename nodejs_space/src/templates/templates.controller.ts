import { Controller, Post, Get, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TemplatesService } from './templates.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Templates')
@Controller('templates')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a workout template' })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  async create(@Request() req: any, @Body() createTemplateDto: CreateTemplateDto) {
    return this.templatesService.create(req.user.userId, createTemplateDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all user templates' })
  @ApiResponse({ status: 200, description: 'Templates retrieved successfully' })
  async findAll(@Request() req: any) {
    return this.templatesService.findAll(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific template' })
  @ApiResponse({ status: 200, description: 'Template retrieved successfully' })
  async findOne(@Param('id') id: string, @Request() req: any) {
    return this.templatesService.findOne(id, req.user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a template' })
  @ApiResponse({ status: 200, description: 'Template deleted successfully' })
  async delete(@Param('id') id: string, @Request() req: any) {
    return this.templatesService.delete(id, req.user.userId);
  }
}
