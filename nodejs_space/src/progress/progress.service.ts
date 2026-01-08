import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProgressDto } from './dto/create-progress.dto';

@Injectable()
export class ProgressService {
  constructor(private prisma: PrismaService) {}

  async createWeightEntry(userId: string, createProgressDto: CreateProgressDto) {
    const entry = await this.prisma.progress.create({
      data: {
        user_id: userId,
        weight: createProgressDto.weight,
        date: new Date(createProgressDto.date),
      },
    });

    return {
      id: entry.id,
      userId: entry.user_id,
      weight: entry.weight,
      date: entry.date.toISOString(),
      createdAt: entry.created_at.toISOString(),
    };
  }

  async getWeightProgress(userId: string) {
    const entries = await this.prisma.progress.findMany({
      where: { user_id: userId },
      orderBy: { date: 'desc' },
    });

    const formattedEntries = entries.map((entry: any) => ({
      id: entry.id,
      weight: entry.weight,
      date: entry.date.toISOString(),
      createdAt: entry.created_at.toISOString(),
    }));

    const trend = this.calculateTrend(entries.map((e: any) => e.weight));

    return {
      entries: formattedEntries,
      trend,
    };
  }

  private calculateTrend(weights: number[]): string {
    if (weights.length < 3) {
      return 'insufficient_data';
    }

    // Get last 3 and previous 3
    const last3 = weights.slice(0, 3);
    const previous3 = weights.slice(3, 6);

    if (previous3.length < 3) {
      return 'insufficient_data';
    }

    const avgLast = last3.reduce((a, b) => a + b, 0) / last3.length;
    const avgPrevious = previous3.reduce((a, b) => a + b, 0) / previous3.length;

    const difference = avgLast - avgPrevious;

    if (Math.abs(difference) <= 0.5) {
      return 'maintaining';
    }

    return difference > 0 ? 'gaining' : 'losing';
  }

  /**
   * Upload progress photo
   */
  async uploadProgressPhoto(userId: string, measurementId: string, imageData: string) {
    if (!imageData) {
      throw new Error('No image data provided');
    }

    // imageData should already be a base64 data URL (data:image/jpeg;base64,...)
    // If it's not, add the prefix
    const dataUrl = imageData.startsWith('data:') ? imageData : `data:image/jpeg;base64,${imageData}`;

    // Verify measurement belongs to user
    const measurement = await this.prisma.body_measurements.findFirst({
      where: { id: measurementId, user_id: userId },
    });

    if (!measurement) {
      throw new Error('Measurement not found');
    }

    // Create progress photo entry
    const photo = await this.prisma.progress_photos.create({
      data: {
        user_id: userId,
        measurement_id: measurementId,
        photo_url: dataUrl,
        photo_type: 'custom',
        date: measurement.date,
      },
    });

    return {
      photoUrl: photo.photo_url,
      photoId: photo.id,
    };
  }

  /**
   * Get progress photos for a measurement
   */
  async getProgressPhotos(userId: string, measurementId: string) {
    const photos = await this.prisma.progress_photos.findMany({
      where: {
        user_id: userId,
        measurement_id: measurementId,
      },
      orderBy: { created_at: 'desc' },
    });

    return photos.map((photo) => ({
      id: photo.id,
      photo_url: photo.photo_url,
      photo_type: photo.photo_type,
      date: photo.date.toISOString(),
      notes: photo.notes,
    }));
  }

  /**
   * Delete progress photo
   */
  async deleteProgressPhoto(userId: string, photoId: string) {
    // Verify photo belongs to user
    const photo = await this.prisma.progress_photos.findFirst({
      where: { id: photoId, user_id: userId },
    });

    if (!photo) {
      throw new Error('Photo not found');
    }

    await this.prisma.progress_photos.delete({
      where: { id: photoId },
    });
  }
}
