import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkoutDto } from './dto/create-workout.dto';
import { UpdateWorkoutDto } from './dto/update-workout.dto';

@Injectable()
export class WorkoutsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createWorkoutDto: CreateWorkoutDto) {
    const workout = await this.prisma.workouts.create({
      data: {
        user_id: userId,
        workout_name: createWorkoutDto.workoutName,
        date: new Date(createWorkoutDto.date),
        body_weight: createWorkoutDto.bodyWeight,
        duration: createWorkoutDto.duration,
        notes: createWorkoutDto.notes,
        exercises: {
          create: createWorkoutDto.exercises.map((exercise) => ({
            exercise_name: exercise.exerciseName,
            sets: exercise.sets as any,
            is_pb: exercise.isPb || false,
          })),
        },
      },
      include: {
        exercises: true,
      },
    });

    return this.formatWorkout(workout);
  }

  async findAll(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [workouts, total] = await Promise.all([
      this.prisma.workouts.findMany({
        where: { user_id: userId },
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          exercises: true,
        },
      }),
      this.prisma.workouts.count({
        where: { user_id: userId },
      }),
    ]);

    const formattedWorkouts = workouts.map((workout: any) => ({
      id: workout.id,
      workoutName: workout.workout_name,
      date: workout.date.toISOString(),
      bodyWeight: workout.body_weight,
      duration: workout.duration,
      notes: workout.notes,
      exerciseCount: workout.exercises.length,
      createdAt: workout.created_at.toISOString(),
    }));

    return {
      workouts: formattedWorkouts,
      total,
      page,
      limit,
    };
  }

  async findOne(userId: string, id: string) {
    const workout = await this.prisma.workouts.findUnique({
      where: { id },
      include: {
        exercises: true,
      },
    });

    if (!workout) {
      throw new NotFoundException('Workout not found');
    }

    if (workout.user_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.formatWorkout(workout);
  }

  async update(userId: string, id: string, updateWorkoutDto: UpdateWorkoutDto) {
    const workout = await this.prisma.workouts.findUnique({
      where: { id },
    });

    if (!workout) {
      throw new NotFoundException('Workout not found');
    }

    if (workout.user_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    // Delete existing exercises if new exercises are provided
    if (updateWorkoutDto.exercises) {
      await this.prisma.exercises.deleteMany({
        where: { workout_id: id },
      });
    }

    const updateData: any = {};
    if (updateWorkoutDto.workoutName) updateData.workout_name = updateWorkoutDto.workoutName;
    if (updateWorkoutDto.date) updateData.date = new Date(updateWorkoutDto.date);
    if (updateWorkoutDto.bodyWeight !== undefined) updateData.body_weight = updateWorkoutDto.bodyWeight;
    if (updateWorkoutDto.duration !== undefined) updateData.duration = updateWorkoutDto.duration;
    if (updateWorkoutDto.notes !== undefined) updateData.notes = updateWorkoutDto.notes;

    if (updateWorkoutDto.exercises) {
      updateData.exercises = {
        create: updateWorkoutDto.exercises.map((exercise) => ({
          exercise_name: exercise.exerciseName,
          sets: exercise.sets as any,
          is_pb: exercise.isPb || false,
        })),
      };
    }

    const updatedWorkout = await this.prisma.workouts.update({
      where: { id },
      data: updateData,
      include: {
        exercises: true,
      },
    });

    return this.formatWorkout(updatedWorkout);
  }

  async remove(userId: string, id: string) {
    const workout = await this.prisma.workouts.findUnique({
      where: { id },
    });

    if (!workout) {
      throw new NotFoundException('Workout not found');
    }

    if (workout.user_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    await this.prisma.workouts.delete({
      where: { id },
    });

    return { message: 'Workout deleted successfully' };
  }

  private formatWorkout(workout: any) {
    return {
      id: workout.id,
      userId: workout.user_id,
      workoutName: workout.workout_name,
      date: workout.date.toISOString(),
      bodyWeight: workout.body_weight,
      duration: workout.duration,
      notes: workout.notes,
      exercises: workout.exercises.map((exercise: any) => ({
        id: exercise.id,
        exerciseName: exercise.exercise_name,
        sets: exercise.sets,
        isPb: exercise.is_pb,
      })),
      createdAt: workout.created_at.toISOString(),
    };
  }
}
