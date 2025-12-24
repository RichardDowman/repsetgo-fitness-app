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
}
