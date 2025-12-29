import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkoutDto } from './dto/create-workout.dto';
import { UpdateWorkoutDto } from './dto/update-workout.dto';
import { PersonalRecordsService } from '../personal-records/personal-records.service';
import { AchievementsService } from '../achievements/achievements.service';
import { BadgesService } from '../badges/badges.service';
import { GoalsService } from '../goals/goals.service';

@Injectable()
export class WorkoutsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => PersonalRecordsService))
    private personalRecordsService: PersonalRecordsService,
    @Inject(forwardRef(() => AchievementsService))
    private achievementsService: AchievementsService,
    @Inject(forwardRef(() => BadgesService))
    private badgesService: BadgesService,
    @Inject(forwardRef(() => GoalsService))
    private goalsService: GoalsService,
  ) {}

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

    // Check for Personal Records
    const prsDetected = [];
    for (const exercise of workout.exercises) {
      const sets = exercise.sets as any[];
      for (const set of sets) {
        if (set.weight && set.reps) {
          const prResult = await this.personalRecordsService.checkAndCreatePR(
            userId,
            exercise.exercise_name,
            parseFloat(set.weight),
            parseInt(set.reps),
            workout.id,
          );
          if (prResult.isNewPR) {
            prsDetected.push({
              exercise: exercise.exercise_name,
              type: prResult.prType,
              previousValue: prResult.previousValue,
            });
          }
        }
      }
    }

    // Update streak
    await this.updateUserStreak(userId, new Date(createWorkoutDto.date));

    // Check for new achievements
    const newAchievements = await this.achievementsService.checkAndUnlockAchievements(userId);

    // Check and award badges (automated badge system)
    const newBadges = await this.badgesService.checkAndAwardBadges(userId);

    // Update goal progress (SMART tracking)
    const completedGoals = await this.goalsService.updateGoalProgress(userId);

    const formattedWorkout = this.formatWorkout(workout);
    
    return {
      ...formattedWorkout,
      prsDetected,
      newAchievements: newAchievements.map((a) => a.achievement),
      newBadges: newBadges.map((b) => b.badge),
      completedGoals: completedGoals || [],
    };
  }

  private async updateUserStreak(userId: string, workoutDate: Date) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
    });

    if (!user) return;

    const today = new Date(workoutDate);
    today.setHours(0, 0, 0, 0);

    const lastWorkout = user.last_workout_date
      ? new Date(user.last_workout_date)
      : null;

    if (lastWorkout) {
      lastWorkout.setHours(0, 0, 0, 0);
      const daysDiff = Math.floor(
        (today.getTime() - lastWorkout.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysDiff === 0) {
        // Same day, no streak change
        return;
      } else if (daysDiff === 1) {
        // Consecutive day, increase streak
        const newStreak = user.current_streak + 1;
        await this.prisma.users.update({
          where: { id: userId },
          data: {
            current_streak: newStreak,
            longest_streak: Math.max(newStreak, user.longest_streak),
            last_workout_date: today,
          },
        });
      } else {
        // Streak broken, reset to 1
        await this.prisma.users.update({
          where: { id: userId },
          data: {
            current_streak: 1,
            last_workout_date: today,
          },
        });
      }
    } else {
      // First workout
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          current_streak: 1,
          longest_streak: 1,
          last_workout_date: today,
        },
      });
    }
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
