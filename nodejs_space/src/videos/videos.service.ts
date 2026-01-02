import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BulkUploadDto, BulkMapExercisesDto } from './dto/bulk-upload.dto';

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

  async bulkUpload(bulkUploadDto: BulkUploadDto) {
    const uploadedVideos = [];

    for (const videoData of bulkUploadDto.videos) {
      // Create video with minimal required fields
      // Title defaults to video ID if not provided
      const createData: any = {
        video_url: videoData.video_url,
        title: videoData.title || 'VIDEO_ID_PLACEHOLDER', // Will be updated with actual ID below
        tags: videoData.tags || [],
        skill_levels: videoData.skill_levels || [],
      };
      
      if (videoData.description) {
        createData.description = videoData.description;
      }
      
      if (videoData.thumbnail_url) {
        createData.thumbnail_url = videoData.thumbnail_url;
      }
      
      const video = await this.prisma.videos.create({
        data: createData,
      });

      // Update title to use video ID if no title was provided
      if (!videoData.title) {
        await this.prisma.videos.update({
          where: { id: video.id },
          data: { title: video.id },
        });
      }

      uploadedVideos.push({
        id: video.id,
        title: videoData.title || video.id,
        video_url: video.video_url,
      });
    }

    return {
      message: `Successfully uploaded ${uploadedVideos.length} videos`,
      videos: uploadedVideos,
      instructions: 'Use these video IDs with the /videos/map-exercises endpoint to link them to exercises',
    };
  }

  async mapExercisesToVideos(bulkMapDto: BulkMapExercisesDto) {
    const results = [];
    const errors = [];

    for (const mapping of bulkMapDto.mappings) {
      try {
        // Verify exercise exists
        const exercise = await this.prisma.exercise_library.findUnique({
          where: { id: mapping.exercise_id },
        });

        if (!exercise) {
          errors.push({
            exercise_id: mapping.exercise_id,
            error: 'Exercise not found',
          });
          continue;
        }

        // Verify video exists
        const video = await this.prisma.videos.findUnique({
          where: { id: mapping.video_id },
        });

        if (!video) {
          errors.push({
            exercise_id: mapping.exercise_id,
            video_id: mapping.video_id,
            error: 'Video not found',
          });
          continue;
        }

        // Map video to exercise
        await this.prisma.exercise_library.update({
          where: { id: mapping.exercise_id },
          data: { form_video_id: mapping.video_id },
        });

        results.push({
          exercise_id: mapping.exercise_id,
          exercise_name: exercise.name,
          video_id: mapping.video_id,
          video_title: video.title,
          status: 'mapped',
        });
      } catch (error) {
        errors.push({
          exercise_id: mapping.exercise_id,
          video_id: mapping.video_id,
          error: error.message,
        });
      }
    }

    return {
      message: `Mapped ${results.length} exercises to videos`,
      successful: results,
      failed: errors,
      total: bulkMapDto.mappings.length,
    };
  }

  async getExercisesWithVideos() {
    const exercises = await this.prisma.exercise_library.findMany({
      where: {
        form_video_id: { not: null },
      },
      select: {
        id: true,
        name: true,
        form_video_id: true,
      },
      orderBy: { name: 'asc' },
    });

    // Fetch video details for each exercise
    const exercisesWithVideos = await Promise.all(
      exercises.map(async (exercise) => {
        const video = exercise.form_video_id 
          ? await this.prisma.videos.findUnique({
              where: { id: exercise.form_video_id },
            })
          : null;

        return {
          exercise_id: exercise.id,
          exercise_name: exercise.name,
          video_id: exercise.form_video_id,
          video_url: video?.video_url || null,
          video_title: video?.title || null,
        };
      }),
    );

    return {
      count: exercisesWithVideos.length,
      exercises: exercisesWithVideos,
    };
  }
}
