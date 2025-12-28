import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VideosService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const videos = await this.prisma.videos.findMany({
      orderBy: { created_at: 'desc' },
    });

    return {
      videos: videos.map((video: any) => ({
        id: video.id,
        title: video.title,
        description: video.description,
        video_url: video.video_url,
        thumbnail_url: video.thumbnail_url,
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
