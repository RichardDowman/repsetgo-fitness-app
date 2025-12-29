import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBodyMeasurementDto } from './dto/create-body-measurement.dto';
import { UpdateBodyMeasurementDto } from './dto/update-body-measurement.dto';
import { GoalsService } from '../goals/goals.service';

@Injectable()
export class BodyMeasurementsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => GoalsService))
    private goalsService: GoalsService,
  ) {}

  async create(userId: string, dto: CreateBodyMeasurementDto) {
    const measurement = await this.prisma.body_measurements.create({
      data: {
        user_id: userId,
        date: new Date(dto.date),
        weight: dto.weight,
        height: dto.height,
        chest: dto.chest,
        waist: dto.waist,
        hips: dto.hips,
        left_arm: dto.left_arm,
        right_arm: dto.right_arm,
        left_thigh: dto.left_thigh,
        right_thigh: dto.right_thigh,
        left_calf: dto.left_calf,
        right_calf: dto.right_calf,
        shoulders: dto.shoulders,
        neck: dto.neck,
        body_fat_percentage: dto.body_fat_percentage,
        notes: dto.notes,
      },
    });

    // Update weight-related goals
    await this.goalsService.updateGoalProgress(userId);

    return measurement;
  }

  async findAll(userId: string) {
    return this.prisma.body_measurements.findMany({
      where: { user_id: userId },
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.body_measurements.findFirst({
      where: { id, user_id: userId },
    });
  }

  async update(id: string, userId: string, dto: UpdateBodyMeasurementDto) {
    const updateData: any = {};
    
    if (dto.date !== undefined) updateData.date = new Date(dto.date);
    if (dto.weight !== undefined) updateData.weight = dto.weight;
    if (dto.height !== undefined) updateData.height = dto.height;
    if (dto.chest !== undefined) updateData.chest = dto.chest;
    if (dto.waist !== undefined) updateData.waist = dto.waist;
    if (dto.hips !== undefined) updateData.hips = dto.hips;
    if (dto.left_arm !== undefined) updateData.left_arm = dto.left_arm;
    if (dto.right_arm !== undefined) updateData.right_arm = dto.right_arm;
    if (dto.left_thigh !== undefined) updateData.left_thigh = dto.left_thigh;
    if (dto.right_thigh !== undefined) updateData.right_thigh = dto.right_thigh;
    if (dto.left_calf !== undefined) updateData.left_calf = dto.left_calf;
    if (dto.right_calf !== undefined) updateData.right_calf = dto.right_calf;
    if (dto.shoulders !== undefined) updateData.shoulders = dto.shoulders;
    if (dto.neck !== undefined) updateData.neck = dto.neck;
    if (dto.body_fat_percentage !== undefined) updateData.body_fat_percentage = dto.body_fat_percentage;
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    return this.prisma.body_measurements.update({
      where: { id, user_id: userId },
      data: updateData,
    });
  }

  async remove(id: string, userId: string) {
    return this.prisma.body_measurements.delete({
      where: { id, user_id: userId },
    });
  }

  async getProgressData(userId: string, measurement: string) {
    const measurements = await this.prisma.body_measurements.findMany({
      where: { user_id: userId },
      orderBy: { date: 'asc' },
    });

    return measurements.map((m) => ({
      date: m.date,
      value: (m as any)[measurement],
    }));
  }
}
