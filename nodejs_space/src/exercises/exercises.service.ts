import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ExerciseType } from '@prisma/client';

@Injectable()
export class ExercisesService {
  constructor(private prisma: PrismaService) {}

  async getAllExercises(type?: string) {
    const where = type ? { type: type as ExerciseType } : {};

    return this.prisma.exercise_library.findMany({
      where,
      orderBy: [
        { type: 'asc' },
        { name: 'asc' },
      ],
      include: {
        video: {
          select: {
            id: true,
            video_url: true,
            thumbnail_url: true,
            title: true,
          },
        },
      },
    });
  }

  async searchExercises(query: string, type?: string) {
    const where: any = {
      name: {
        contains: query,
        mode: 'insensitive',
      },
    };

    if (type) {
      where.type = type as ExerciseType;
    }

    return this.prisma.exercise_library.findMany({
      where,
      orderBy: { name: 'asc' },
      take: 20,
      include: {
        video: {
          select: {
            id: true,
            video_url: true,
            thumbnail_url: true,
            title: true,
          },
        },
      },
    });
  }

  async getExercisesByMuscleGroup(muscleGroup: string) {
    return this.prisma.exercise_library.findMany({
      where: { muscle_group: muscleGroup },
      orderBy: { name: 'asc' },
      include: {
        video: {
          select: {
            id: true,
            video_url: true,
            thumbnail_url: true,
            title: true,
          },
        },
      },
    });
  }

  async getExerciseByName(name: string) {
    return this.prisma.exercise_library.findUnique({
      where: { name },
      include: {
        video: {
          select: {
            id: true,
            video_url: true,
            thumbnail_url: true,
            title: true,
          },
        },
      },
    });
  }
}
