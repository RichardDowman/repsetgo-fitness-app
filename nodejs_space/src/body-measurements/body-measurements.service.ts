import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBodyMeasurementDto } from './dto/create-body-measurement.dto';

@Injectable()
export class BodyMeasurementsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateBodyMeasurementDto) {
    return this.prisma.body_measurements.create({
      data: {
        user_id: userId,
        date: new Date(dto.date),
        weight: dto.weight,
        chest: dto.chest,
        waist: dto.waist,
        hips: dto.hips,
        left_arm: dto.leftArm,
        right_arm: dto.rightArm,
        left_thigh: dto.leftThigh,
        right_thigh: dto.rightThigh,
        left_calf: dto.leftCalf,
        right_calf: dto.rightCalf,
        shoulders: dto.shoulders,
        neck: dto.neck,
        notes: dto.notes,
      },
    });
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
