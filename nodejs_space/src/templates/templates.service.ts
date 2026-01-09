import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

@Injectable()
export class TemplatesService {
  private readonly FREE_WORKOUT_TEMPLATES = 3;

  constructor(
    private prisma: PrismaService,
    private subscriptionsService: SubscriptionsService,
  ) {}

  async create(userId: string, createTemplateDto: CreateTemplateDto) {
    // Check if user has premium access
    const hasPremium = await this.subscriptionsService.hasPremiumAccess(userId);

    if (!hasPremium) {
      // Count existing templates
      const existingTemplates = await this.prisma.workout_templates.count({
        where: { user_id: userId },
      });

      if (existingTemplates >= this.FREE_WORKOUT_TEMPLATES) {
        throw new ForbiddenException(
          `Free users can save up to ${this.FREE_WORKOUT_TEMPLATES} workout templates. Upgrade to Premium for unlimited templates!`,
        );
      }
    }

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
