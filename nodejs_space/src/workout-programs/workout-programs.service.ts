import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkoutProgramsService {
  constructor(private prisma: PrismaService) {}

  async findAll(difficulty?: string, goal?: string) {
    const where: any = {};
    if (difficulty) where.difficulty = difficulty;
    if (goal) where.goal = goal;

    return this.prisma.workout_programs.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.workout_programs.findUnique({
      where: { id },
    });
  }

  async enrollUser(userId: string, programId: string) {
    // Check if already enrolled
    const existing = await this.prisma.program_assignments.findFirst({
      where: {
        user_id: userId,
        program_id: programId,
        completed: false,
      },
    });

    if (existing) {
      return { message: 'Already enrolled in this program', assignment: existing };
    }

    const assignment = await this.prisma.program_assignments.create({
      data: {
        user_id: userId,
        program_id: programId,
      },
      include: { program: true },
    });

    return { message: 'Successfully enrolled', assignment };
  }

  async getUserPrograms(userId: string) {
    return this.prisma.program_assignments.findMany({
      where: { user_id: userId },
      include: { program: true },
      orderBy: { started_at: 'desc' },
    });
  }

  async updateProgress(assignmentId: string, userId: string, week: number, day: number) {
    return this.prisma.program_assignments.update({
      where: { id: assignmentId, user_id: userId },
      data: {
        current_week: week,
        current_day: day,
      },
    });
  }

  async completeProgram(assignmentId: string, userId: string) {
    return this.prisma.program_assignments.update({
      where: { id: assignmentId, user_id: userId },
      data: { completed: true },
    });
  }
}
