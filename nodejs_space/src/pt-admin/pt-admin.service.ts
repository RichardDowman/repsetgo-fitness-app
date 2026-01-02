import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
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
      // Delete old thumbnail if it exists
      if (video.thumbnail_url) {
        const oldThumbnailPath = path.join(process.cwd(), video.thumbnail_url);
        if (fs.existsSync(oldThumbnailPath)) {
          fs.unlinkSync(oldThumbnailPath);
        }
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
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }
    
    if (video.thumbnail_url) {
      const thumbnailPath = path.join(process.cwd(), video.thumbnail_url);
      if (fs.existsSync(thumbnailPath)) {
        fs.unlinkSync(thumbnailPath);
      }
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

  // Exercise Videos Management
  async getExerciseVideos(type?: string, status?: string, search?: string) {
    const where: any = {};
    
    if (type) {
      where.type = type;
    }
    
    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    const exercises = await this.prisma.exercise_library.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    // Filter by status if specified
    let filteredExercises = exercises;
    if (status === 'linked') {
      filteredExercises = exercises.filter(e => e.form_video_id);
    } else if (status === 'missing') {
      filteredExercises = exercises.filter(e => !e.form_video_id);
    }

    return filteredExercises;
  }

  async linkVideoToExercise(exerciseId: string, videoId: string) {
    const exercise = await this.prisma.exercise_library.findUnique({
      where: { id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException('Exercise not found');
    }

    const updated = await this.prisma.exercise_library.update({
      where: { id: exerciseId },
      data: { form_video_id: videoId },
    });

    return {
      message: 'Video linked successfully',
      exercise: updated,
    };
  }

  async removeVideoFromExercise(exerciseId: string) {
    const exercise = await this.prisma.exercise_library.findUnique({
      where: { id: exerciseId },
    });

    if (!exercise) {
      throw new NotFoundException('Exercise not found');
    }

    const updated = await this.prisma.exercise_library.update({
      where: { id: exerciseId },
      data: { form_video_id: null },
    });

    return {
      message: 'Video link removed successfully',
      exercise: updated,
    };
  }

  async bulkImportExerciseVideos(file: Express.Multer.File) {
    const fs = require('fs');
    const path = require('path');
    const csvContent = fs.readFileSync(file.path, 'utf-8');

    // Parse CSV
    const lines = csvContent.split('\n').filter((line: string) => line.trim());
    const headers = lines[0].toLowerCase().split(',').map((h: string) => h.trim());
    
    const nameIndex = headers.findIndex((h: string) => h.includes('name') || h.includes('exercise'));
    const videoIndex = headers.findIndex((h: string) => h.includes('video'));

    if (nameIndex === -1 || videoIndex === -1) {
      throw new BadRequestException('CSV must have "exercise_name" and "video_id" columns');
    }

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    // Process each row
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      const values = line.split(',').map((v: string) => v.trim());
      const exerciseName = values[nameIndex];
      const videoId = values[videoIndex];

      if (!exerciseName || !videoId) {
        errors.push(`Row ${i + 1}: Missing name or video ID`);
        skipped++;
        continue;
      }

      try {
        // Find exercise by name (case insensitive)
        const exercise = await this.prisma.exercise_library.findFirst({
          where: {
            name: {
              equals: exerciseName,
              mode: 'insensitive',
            },
          },
        });

        if (!exercise) {
          errors.push(`Row ${i + 1}: Exercise "${exerciseName}" not found`);
          skipped++;
          continue;
        }

        // Update exercise with video ID
        await this.prisma.exercise_library.update({
          where: { id: exercise.id },
          data: { form_video_id: videoId },
        });

        imported++;
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error.message}`);
        skipped++;
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(file.path);

    return {
      imported,
      skipped,
      errors: errors.length > 0 ? errors.slice(0, 10) : [], // Return first 10 errors
      message: `Successfully imported ${imported} videos. Skipped ${skipped} rows.`,
    };
  }
}
