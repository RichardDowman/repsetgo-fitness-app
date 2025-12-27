import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVideoDto } from './dto/create-video.dto';
import { UpdateVideoDto } from './dto/update-video.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PtAdminService {
  private uploadDir = path.join(process.cwd(), 'uploads');

  constructor(private prisma: PrismaService) {
    // Ensure upload directory exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async createVideo(
    adminId: string,
    createVideoDto: CreateVideoDto,
    videoFile: Express.Multer.File,
    thumbnailFile: Express.Multer.File,
  ) {
    const videoUrl = `/uploads/${videoFile.filename}`;
    const thumbnailUrl = `/uploads/${thumbnailFile.filename}`;

    const video = await this.prisma.videos.create({
      data: {
        title: createVideoDto.title,
        description: createVideoDto.description,
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        uploaded_by: adminId,
      },
    });

    return {
      id: video.id,
      title: video.title,
      description: video.description,
      videoUrl: video.video_url,
      thumbnailUrl: video.thumbnail_url,
      uploadedBy: video.uploaded_by,
      createdAt: video.created_at.toISOString(),
    };
  }

  async updateVideo(
    id: string,
    updateVideoDto: UpdateVideoDto,
    thumbnailFile?: Express.Multer.File,
  ) {
    const video = await this.prisma.videos.findUnique({
      where: { id },
    });

    if (!video) {
      throw new NotFoundException('Video not found');
    }

    const updateData: any = {};
    if (updateVideoDto.title) updateData.title = updateVideoDto.title;
    if (updateVideoDto.description) updateData.description = updateVideoDto.description;
    if (thumbnailFile) {
      // Delete old thumbnail
      const oldThumbnailPath = path.join(process.cwd(), video.thumbnail_url);
      if (fs.existsSync(oldThumbnailPath)) {
        fs.unlinkSync(oldThumbnailPath);
      }
      updateData.thumbnail_url = `/uploads/${thumbnailFile.filename}`;
    }

    const updatedVideo = await this.prisma.videos.update({
      where: { id },
      data: updateData,
    });

    return {
      id: updatedVideo.id,
      title: updatedVideo.title,
      description: updatedVideo.description,
      videoUrl: updatedVideo.video_url,
      thumbnailUrl: updatedVideo.thumbnail_url,
      uploadedBy: updatedVideo.uploaded_by,
      createdAt: updatedVideo.created_at.toISOString(),
    };
  }

  async getVideos() {
    const videos = await this.prisma.videos.findMany({
      orderBy: {
        created_at: 'desc',
      },
    });

    return {
      videos: videos.map((video) => ({
        id: video.id,
        title: video.title,
        description: video.description,
        videoUrl: video.video_url,
        thumbnailUrl: video.thumbnail_url,
        uploadedBy: video.uploaded_by,
        createdAt: video.created_at.toISOString(),
      })),
    };
  }

  async deleteVideo(id: string) {
    const video = await this.prisma.videos.findUnique({
      where: { id },
    });

    if (!video) {
      throw new NotFoundException('Video not found');
    }

    // Delete files
    const videoPath = path.join(process.cwd(), video.video_url);
    const thumbnailPath = path.join(process.cwd(), video.thumbnail_url);

    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }
    if (fs.existsSync(thumbnailPath)) {
      fs.unlinkSync(thumbnailPath);
    }

    await this.prisma.videos.delete({
      where: { id },
    });

    return { message: 'Video deleted successfully' };
  }

  async getUsers() {
    const users = await this.prisma.users.findMany({
      include: {
        _count: {
          select: { workouts: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return {
      users: users.map((user: any) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        workoutCount: user._count.workouts,
        joinDate: user.created_at.toISOString(),
      })),
    };
  }

  async getDashboard() {
    const [totalUsers, totalVideos, recentWorkouts] = await Promise.all([
      this.prisma.users.count(),
      this.prisma.videos.count(),
      this.prisma.workouts.findMany({
        take: 10,
        orderBy: { created_at: 'desc' },
        include: {
          user: true,
        },
      }),
    ]);

    const recentActivity = recentWorkouts.map((workout: any) => ({
      type: 'workout',
      userName: workout.user.name,
      details: `Completed ${workout.workout_name}`,
      timestamp: workout.created_at.toISOString(),
    }));

    return {
      totalUsers,
      totalVideos,
      recentActivity,
    };
  }
}
