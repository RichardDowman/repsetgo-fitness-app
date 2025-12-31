import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkoutProgramsService {
  constructor(private prisma: PrismaService) {}

  async findAll(difficulty?: string, goal?: string) {
    const where: any = {};
    if (difficulty) where.difficulty = difficulty;
    if (goal) where.goal = goal;

    const programs = await this.prisma.workout_programs.findMany({
      where,
    });

    // Sort by difficulty: beginner -> intermediate -> advanced
    const difficultyOrder: { [key: string]: number } = { 
      beginner: 1, 
      intermediate: 2, 
      advanced: 3 
    };
    return programs.sort((a, b) => {
      const orderA = difficultyOrder[a.difficulty] || 999;
      const orderB = difficultyOrder[b.difficulty] || 999;
      return orderA - orderB;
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

  async startProgramWithAssessment(
    userId: string,
    programId: string,
    assessmentData: {
      squat_max: number;
      bench_max: number;
      deadlift_max: number;
      ohp_max: number;
    },
  ) {
    // Check if already enrolled
    const existing = await this.prisma.program_assignments.findFirst({
      where: {
        user_id: userId,
        program_id: programId,
        completed: false,
      },
    });

    if (existing) {
      // Update assessment data if already enrolled
      const updated = await this.prisma.program_assignments.update({
        where: { id: existing.id },
        data: {
          assessment_data: assessmentData as any,
        },
        include: { program: true },
      });
      return { message: 'Assessment data updated', assignment: updated };
    }

    // Create new enrollment with assessment
    const assignment = await this.prisma.program_assignments.create({
      data: {
        user_id: userId,
        program_id: programId,
        assessment_data: assessmentData as any,
      },
      include: { program: true },
    });

    return { message: 'Successfully enrolled with assessment', assignment };
  }

  calculateWeight(lift: string, intensityPercent: number, assessmentData: any): number {
    const maxMap: Record<string, string> = {
      squat: 'squat_max',
      bench: 'bench_max',
      deadlift: 'deadlift_max',
      ohp: 'ohp_max',
    };

    const maxField = maxMap[lift];
    if (!maxField || !assessmentData || !assessmentData[maxField]) {
      return 0; // No assessment data
    }

    const oneRepMax = parseFloat(assessmentData[maxField]);
    const calculatedWeight = Math.round((oneRepMax * intensityPercent) / 100);
    return calculatedWeight;
  }

  async getTodaysWorkout(userId: string) {
    // Find active program
    const assignment = await this.prisma.program_assignments.findFirst({
      where: {
        user_id: userId,
        completed: false,
      },
      include: { program: true },
      orderBy: { started_at: 'desc' },
    });

    if (!assignment) {
      return null;
    }

    const programWeeks = assignment.program.program_weeks as any[];
    const currentWeek = assignment.current_week;
    const currentDay = assignment.current_day;

    // Find the workout for current week and day
    const weekData = programWeeks.find((w: any) => w.week === currentWeek);
    if (!weekData) {
      return null;
    }

    const workout = weekData.workouts.find((w: any) => w.day === currentDay);
    if (!workout) {
      return null;
    }

    // Calculate weights based on assessment data
    const assessmentData = assignment.assessment_data as any;
    const exercisesWithWeights = workout.exercises.map((ex: any) => {
      let targetWeight = 0;
      
      if (ex.lift && ex.intensity_percent && assessmentData) {
        targetWeight = this.calculateWeight(
          ex.lift,
          ex.intensity_percent,
          assessmentData,
        );
      }

      // Structure sets properly for frontend
      const sets = [];
      const numSets = ex.sets || 3; // Default to 3 sets if not specified
      const reps = ex.reps || 10; // Default to 10 reps if not specified

      for (let i = 1; i <= numSets; i++) {
        sets.push({
          set_number: i,
          target_weight: targetWeight,
          target_reps: reps,
          set_type: ex.set_type || 'standard',
        });
      }

      return {
        id: ex.id || `ex_${Math.random()}`,
        name: ex.name,
        sets: sets,
        notes: ex.notes || '',
      };
    });

    return {
      assignment_id: assignment.id,
      program_name: assignment.program.name,
      week_number: currentWeek,
      day_number: currentDay,
      name: workout.name,
      exercises: exercisesWithWeights,
    };
  }

  async getWorkoutForWeek(userId: string, weekNumber: number) {
    const assignment = await this.prisma.program_assignments.findFirst({
      where: {
        user_id: userId,
        completed: false,
      },
      include: { program: true },
      orderBy: { started_at: 'desc' },
    });

    if (!assignment) {
      return null;
    }

    const programWeeks = assignment.program.program_weeks as any[];
    const weekData = programWeeks.find((w: any) => w.week === weekNumber);

    if (!weekData) {
      return null;
    }

    const assessmentData = assignment.assessment_data as any;

    // Calculate weights for all workouts in the week
    const workoutsWithWeights = weekData.workouts.map((workout: any) => ({
      day: workout.day,
      name: workout.name,
      exercises: workout.exercises.map((ex: any) => {
        if (ex.lift && ex.intensity_percent && assessmentData) {
          const calculatedWeight = this.calculateWeight(
            ex.lift,
            ex.intensity_percent,
            assessmentData,
          );
          return {
            ...ex,
            calculated_weight: calculatedWeight,
          };
        }
        return ex;
      }),
    }));

    return {
      assignment_id: assignment.id,
      program_name: assignment.program.name,
      week: weekNumber,
      workouts: workoutsWithWeights,
    };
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

  async exitProgram(assignmentId: string, userId: string) {
    // Delete the program assignment (user exits the program)
    return this.prisma.program_assignments.delete({
      where: { id: assignmentId, user_id: userId },
    });
  }
}
