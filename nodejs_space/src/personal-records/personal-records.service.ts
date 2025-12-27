import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PersonalRecordsService {
  constructor(private prisma: PrismaService) {}

  async getPersonalRecords(userId: string, exerciseName?: string) {
    const where: any = { user_id: userId };
    if (exerciseName) {
      where.exercise_name = exerciseName;
    }

    return this.prisma.personal_records.findMany({
      where,
      orderBy: { date: 'desc' },
    });
  }

  async checkAndCreatePR(
    userId: string,
    exerciseName: string,
    weight: number,
    reps: number,
    workoutId: string,
  ): Promise<{ isNewPR: boolean; prType?: string; previousValue?: number }> {
    // Calculate one-rep max using Epley formula
    const oneRepMax = weight * (1 + reps / 30);

    // Get existing PRs for this exercise
    const existingPRs = await this.prisma.personal_records.findMany({
      where: {
        user_id: userId,
        exercise_name: exerciseName,
      },
    });

    let isNewPR = false;
    let prType: string | undefined;
    let previousValue: number | undefined;

    // Check for max weight PR
    const maxWeightPR = existingPRs.find((pr) => pr.record_type === 'max_weight');
    if (!maxWeightPR || weight > maxWeightPR.value) {
      await this.prisma.personal_records.create({
        data: {
          user_id: userId,
          exercise_name: exerciseName,
          record_type: 'max_weight',
          value: weight,
          reps,
          date: new Date(),
          workout_id: workoutId,
        },
      });
      isNewPR = true;
      prType = 'max_weight';
      previousValue = maxWeightPR?.value;
    }

    // Check for one rep max PR
    const oneRepMaxPR = existingPRs.find((pr) => pr.record_type === 'one_rep_max');
    if (!oneRepMaxPR || oneRepMax > oneRepMaxPR.value) {
      await this.prisma.personal_records.create({
        data: {
          user_id: userId,
          exercise_name: exerciseName,
          record_type: 'one_rep_max',
          value: Math.round(oneRepMax * 10) / 10,
          reps,
          date: new Date(),
          workout_id: workoutId,
        },
      });
      isNewPR = true;
      if (!prType) {
        prType = 'one_rep_max';
        previousValue = oneRepMaxPR?.value;
      }
    }

    // Check for max reps PR (at same weight)
    const sameWeightPRs = existingPRs.filter(
      (pr) => pr.record_type === 'max_reps' && Math.abs(pr.value - weight) < 0.1,
    );
    const maxRepsAtWeight = Math.max(...sameWeightPRs.map((pr) => pr.reps || 0), 0);
    if (reps > maxRepsAtWeight) {
      await this.prisma.personal_records.create({
        data: {
          user_id: userId,
          exercise_name: exerciseName,
          record_type: 'max_reps',
          value: weight,
          reps,
          date: new Date(),
          workout_id: workoutId,
        },
      });
      isNewPR = true;
      if (!prType) {
        prType = 'max_reps';
        previousValue = maxRepsAtWeight;
      }
    }

    return { isNewPR, prType, previousValue };
  }

  async getExerciseHistory(userId: string, exerciseName: string) {
    // Get all workouts with this exercise
    const workouts = await this.prisma.workouts.findMany({
      where: { user_id: userId },
      include: {
        exercises: {
          where: { exercise_name: exerciseName },
        },
      },
      orderBy: { date: 'asc' },
    });

    // Extract exercise data with dates
    const history = workouts
      .filter((w) => w.exercises.length > 0)
      .map((w) => {
        const exercise = w.exercises[0];
        const sets = exercise.sets as any[];
        const maxWeight = Math.max(...sets.map((s) => parseFloat(s.weight) || 0));
        const maxReps = Math.max(...sets.map((s) => parseInt(s.reps) || 0));
        const totalVolume = sets.reduce(
          (sum, s) => sum + (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0),
          0,
        );

        return {
          date: w.date,
          max_weight: maxWeight,
          max_reps: maxReps,
          total_volume: totalVolume,
          sets: sets.length,
        };
      });

    // Calculate personal records
    let personalRecord = null;
    if (history.length > 0) {
      const maxWeight = Math.max(...history.map(h => h.max_weight));
      const maxReps = Math.max(...history.map(h => h.max_reps));
      
      // Calculate estimated 1RM using Brzycki formula: weight × (36 / (37 - reps))
      const oneRepMax = history.reduce((max, h) => {
        if (h.max_reps > 0 && h.max_weight > 0) {
          const estimated1RM = h.max_weight * (36 / (37 - h.max_reps));
          return Math.max(max, estimated1RM);
        }
        return max;
      }, 0);

      personalRecord = {
        max_weight: maxWeight,
        max_reps: maxReps,
        one_rep_max: Math.round(oneRepMax * 10) / 10,
      };
    }

    return {
      history,
      personalRecord,
    };
  }
}
