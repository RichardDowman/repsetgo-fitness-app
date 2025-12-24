import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTemplateDto } from './dto/create-template.dto';

@Injectable()
export class TemplatesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createTemplateDto: CreateTemplateDto) {
    return this.prisma.workout_templates.create({
      data: {
        user_id: userId,
        name: createTemplateDto.name,
        description: createTemplateDto.description || '',
        exercises: createTemplateDto.exercises as any,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.workout_templates.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.workout_templates.findFirst({
      where: {
        id,
        user_id: userId,
      },
    });
  }

  async delete(id: string, userId: string) {
    return this.prisma.workout_templates.deleteMany({
      where: {
        id,
        user_id: userId,
      },
    });
  }
}
