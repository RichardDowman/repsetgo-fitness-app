import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VideosService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: { tag?: string; skillLevel?: string; search?: string }) {
    const where: any = {};

    // Filter by tag (muscle group, equipment, etc.)
    if (filters?.tag) {
      where.tags = {
        has: filters.tag.toLowerCase(),
      };
    }

    // Filter by skill level
    if (filters?.skillLevel) {
      where.skill_levels = {
        has: filters.skillLevel.toLowerCase(),
      };
    }

    // Search in title and description
    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const videos = await this.prisma.videos.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });

    return {
      videos: videos.map((video: any) => ({
        id: video.id,
        title: video.title,
        description: video.description,
        video_url: video.video_url,
        thumbnail_url: video.thumbnail_url,
        tags: video.tags,
        skill_levels: video.skill_levels,
        created_at: video.created_at.toISOString(),
      })),
    };
  }

  async findOne(id: string) {
    const video = await this.prisma.videos.findUnique({
      where: { id },
    });

    if (!video) {
      throw new NotFoundException('Video not found');
    }

    return {
      id: video.id,
      title: video.title,
      description: video.description,
      video_url: video.video_url,
      thumbnail_url: video.thumbnail_url,
      created_at: video.created_at.toISOString(),
    };
  }
}
