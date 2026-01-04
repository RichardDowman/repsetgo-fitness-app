import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { addProgramStructure, addWorkoutStructure } from '../common/workout-structure.utils';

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
    const program = await this.prisma.workout_programs.findUnique({
      where: { id },
    });
    
    if (!program) return null;
    
    // Add industry-standard warm-up and cool-down
    return addProgramStructure(program, { adjustDuration: false });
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
    // Map full exercise names to lift codes
    const exerciseToLiftCode: Record<string, string> = {
      // Primary lifts
      'Barbell Squat': 'squat',
      'Barbell Bench Press': 'bench',
      'Bench Press': 'bench',
      'Deadlift': 'deadlift',
      'Barbell Deadlift': 'deadlift',
      'Overhead Press': 'ohp',
      'OHP': 'ohp',
      
      // Squat variations
      'Front Squat': 'squat',
      'Goblet Squat': 'squat',
      'Sumo Squat': 'squat',
      'Hack Squat': 'squat',
      'Bulgarian Split Squat': 'squat',
      
      // Deadlift variations
      'Romanian Deadlift': 'deadlift',
      'Sumo Deadlift': 'deadlift',
      'Trap Bar Deadlift': 'deadlift',
      
      // Bench variations
      'Incline Barbell Bench Press': 'bench',
      'Incline Barbell Press': 'bench',
      'Incline Bench Press': 'bench',
      'Close Grip Bench Press': 'bench',
      'Decline Bench Press': 'bench',
      
      // Row variations (based on deadlift strength)
      'Barbell Row': 'deadlift',
      'Bent Over Barbell Row': 'deadlift',
      'One Arm Dumbbell Row': 'deadlift',
      'Bent Over Dumbbell Row': 'deadlift',
      'Chest Supported Row': 'deadlift',
      'T-Bar Row': 'deadlift',
      
      // Pull-up variations (based on deadlift strength)
      'Pull Ups': 'deadlift',
      'Pull-Ups': 'deadlift',
      'Wide Grip Pull Ups': 'deadlift',
      'Neutral Grip Pull Ups': 'deadlift',
      'Chin Ups': 'deadlift',
      'Chin-Ups': 'deadlift',
    };
    
    // Convert lift name to code (normalize to handle case variations)
    let liftCode = lift;
    if (exerciseToLiftCode[lift]) {
      liftCode = exerciseToLiftCode[lift];
    } else {
      // Try case-insensitive match
      const liftLower = lift.toLowerCase();
      const matchedKey = Object.keys(exerciseToLiftCode).find(
        key => key.toLowerCase() === liftLower
      );
      if (matchedKey) {
        liftCode = exerciseToLiftCode[matchedKey];
      }
    }
    
    const maxMap: Record<string, string> = {
      squat: 'squat_max',
      bench: 'bench_max',
      deadlift: 'deadlift_max',
      ohp: 'ohp_max',
    };

    const maxField = maxMap[liftCode];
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

    // Get user profile for unit preferences
    const userProfile = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { 
        weight_unit: true, 
        distance_unit: true 
      },
    });

    const programWeeks = assignment.program.program_weeks as any[];
    const currentWeek = assignment.current_week;
    const currentDay = assignment.current_day;

    // Find the workout for current week and day
    const weekData = programWeeks.find((w: any) => w.week === currentWeek);
    if (!weekData) {
      return null;
    }

    let workout = weekData.workouts.find((w: any) => w.day === currentDay);
    if (!workout) {
      return null;
    }

    // Add industry-standard warm-up and cool-down
    workout = addWorkoutStructure(workout, { adjustDuration: false });
    
    console.log('\n🏋️ [Backend] After addWorkoutStructure, exercise count:', workout.exercises.length);
    workout.exercises.forEach((ex: any, idx: number) => {
      const exerciseName = ex.name || ex.exerciseName || 'Unknown';
      console.log(`  [${idx}] ${exerciseName}:`, {
        name: ex.name,
        exerciseName: ex.exerciseName,
        type: ex.type,
        sets: ex.sets,
        category: ex.category,
      });
    });

    // Calculate weights based on assessment data
    const assessmentData = assignment.assessment_data as any;
    
    // Map lift codes to display names
    const liftNameMap: Record<string, string> = {
      squat: 'Barbell Squat',
      bench: 'Bench Press',
      deadlift: 'Barbell Deadlift',
      ohp: 'Overhead Press',
    };
    
    const exercisesWithWeights = workout.exercises.map((ex: any, idx: number) => {
      console.log(`\n[Mapping ${idx}] Exercise:`, ex.name || ex.exerciseName);
      console.log(`  Raw ex.type: "${ex.type}" (typeof: ${typeof ex.type})`);
      console.log(`  Raw ex.category: "${ex.category}"`);
      console.log(`  Raw ex.sets: ${ex.sets} (typeof: ${typeof ex.sets})`);
      
      const exerciseType = ex.type || 'RESISTANCE';
      const exerciseName = ex.name || ex.exerciseName || ex.lift || 'Unknown Exercise';
      const category = ex.category || 'strength';
      
      console.log(`  → Final exerciseType: "${exerciseType}"`);
      
      // Handle CARDIO exercises
      if (exerciseType === 'CARDIO') {
        const duration = ex.duration || 300; // Default 5 minutes
        let distance = ex.distance || 0;
        let speed = 0;
        
        // Calculate appropriate warm-up values based on exercise name
        if (exerciseName.toLowerCase().includes('jog')) {
          // Light jog: 8-10 km/h for 5 minutes = ~0.7km
          speed = 9;
          distance = 0.75;
        } else if (exerciseName.toLowerCase().includes('walk')) {
          // Cool-down walk: 4-5 km/h for 3 minutes = ~0.25km
          speed = 5;
          distance = 0.25;
        }
        
        return {
          id: ex.id || `ex_${Math.random()}`,
          name: exerciseName,
          type: exerciseType,
          category,
          sets: [{
            set_number: 1,
            duration,
            distance,
            speed,
          }],
          notes: ex.notes || '',
        };
      }
      
      // Handle STRETCHING exercises
      if (exerciseType === 'STRETCHING') {
        const duration = ex.duration || (ex.reps ? ex.reps : 30);
        
        return {
          id: ex.id || `ex_${Math.random()}`,
          name: exerciseName,
          type: exerciseType,
          category,
          sets: [{
            set_number: 1,
            duration,
          }],
          notes: ex.notes || '',
        };
      }
      
      // Handle RESISTANCE exercises (main lifts and accessories)
      let targetWeight = 0;
      let targetReps = 10; // Default
      
      // Parse reps (handle "8-10" string format or number)
      if (typeof ex.reps === 'string') {
        const repsParts = ex.reps.split('-');
        targetReps = parseInt(repsParts[0]) || 10;
      } else if (typeof ex.reps === 'number') {
        targetReps = ex.reps;
      }
      
      // Check if this is a main lift (has 'lift' and 'intensity_percent' fields)
      if (ex.lift && ex.intensity_percent) {
        // Main lift: Calculate weight dynamically using intensity_percent
        if (assessmentData) {
          targetWeight = this.calculateWeight(ex.lift, ex.intensity_percent, assessmentData);
        }
      } else {
        // Accessory exercise: Calculate weight based on exercise name
        if (assessmentData && exerciseName !== 'Unknown Exercise') {
          const exerciseNameLower = exerciseName.toLowerCase();
          
          // CHEST EXERCISES
          if (exerciseNameLower.includes('bench press') && exerciseNameLower.includes('barbell')) {
            // Barbell bench variations
            if (exerciseNameLower.includes('incline')) {
              targetWeight = Math.round(assessmentData.bench_max * 0.72);
            } else if (exerciseNameLower.includes('decline')) {
              targetWeight = Math.round(assessmentData.bench_max * 0.87);
            } else if (exerciseNameLower.includes('close grip')) {
              targetWeight = Math.round(assessmentData.bench_max * 0.72);
            } else {
              targetWeight = Math.round(assessmentData.bench_max * 0.82);
            }
          } else if (exerciseNameLower.includes('dumbbell press') || exerciseNameLower.includes('dumbbell bench')) {
            // Dumbbell press variations (per dumbbell)
            if (exerciseNameLower.includes('incline')) {
              targetWeight = Math.round(assessmentData.bench_max * 0.27);
            } else {
              targetWeight = Math.round(assessmentData.bench_max * 0.32);
            }
          } else if (exerciseNameLower.includes('flye') || exerciseNameLower.includes('fly')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.17);
          } else if (exerciseNameLower.includes('cable crossover')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.17);
          } else if (exerciseNameLower.includes('pec deck')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.22);
          }
          // BACK EXERCISES
          else if (exerciseNameLower.includes('deadlift') && exerciseNameLower.includes('barbell')) {
            targetWeight = Math.round(assessmentData.deadlift_max * 0.82);
          } else if (exerciseNameLower.includes('row') && exerciseNameLower.includes('barbell')) {
            targetWeight = Math.round(assessmentData.deadlift_max * 0.55);
          } else if (exerciseNameLower.includes('row') && exerciseNameLower.includes('dumbbell')) {
            // Per dumbbell
            targetWeight = Math.round(assessmentData.deadlift_max * 0.22);
          } else if (exerciseNameLower.includes('t-bar') || exerciseNameLower.includes('t bar')) {
            targetWeight = Math.round(assessmentData.deadlift_max * 0.52);
          } else if (exerciseNameLower.includes('cable') && exerciseNameLower.includes('row')) {
            targetWeight = Math.round(assessmentData.deadlift_max * 0.50);
          } else if (exerciseNameLower.includes('row')) {
            // Generic row (cable/machine)
            targetWeight = Math.round(assessmentData.deadlift_max * 0.50);
          } else if (exerciseNameLower.includes('pulldown') || exerciseNameLower.includes('lat pull')) {
            targetWeight = Math.round(assessmentData.deadlift_max * 0.55);
          } else if (exerciseNameLower.includes('pull up') || exerciseNameLower.includes('pullup') || exerciseNameLower.includes('chin up')) {
            targetWeight = 0; // Bodyweight
          }
          // SHOULDER EXERCISES
          else if (exerciseNameLower.includes('overhead press') && exerciseNameLower.includes('barbell')) {
            targetWeight = Math.round(assessmentData.ohp_max * 0.82);
          } else if (exerciseNameLower.includes('military press')) {
            targetWeight = Math.round(assessmentData.ohp_max * 0.77);
          } else if (exerciseNameLower.includes('overhead press') || exerciseNameLower.includes('shoulder press')) {
            // Dumbbell shoulder press (per dumbbell)
            targetWeight = Math.round(assessmentData.ohp_max * 0.32);
          } else if (exerciseNameLower.includes('lateral raise') || exerciseNameLower.includes('side raise')) {
            // CRITICAL FIX: Lateral raises are very light (per dumbbell)
            targetWeight = Math.round(assessmentData.ohp_max * 0.13);
          } else if (exerciseNameLower.includes('front raise')) {
            targetWeight = Math.round(assessmentData.ohp_max * 0.16);
          } else if (exerciseNameLower.includes('rear delt') || exerciseNameLower.includes('reverse fly')) {
            targetWeight = Math.round(assessmentData.ohp_max * 0.11);
          } else if (exerciseNameLower.includes('face pull')) {
            targetWeight = Math.round(assessmentData.ohp_max * 0.22);
          } else if (exerciseNameLower.includes('shrug')) {
            targetWeight = Math.round(assessmentData.deadlift_max * 0.55);
          }
          // ARM EXERCISES
          else if (exerciseNameLower.includes('curl') && exerciseNameLower.includes('barbell')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.27);
          } else if (exerciseNameLower.includes('curl') && exerciseNameLower.includes('dumbbell')) {
            // Dumbbell curls (per dumbbell)
            targetWeight = Math.round(assessmentData.bench_max * 0.16);
          } else if (exerciseNameLower.includes('curl') && exerciseNameLower.includes('hammer')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.20);
          } else if (exerciseNameLower.includes('curl') && exerciseNameLower.includes('cable')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.22);
          } else if (exerciseNameLower.includes('curl') && exerciseNameLower.includes('preacher')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.22);
          } else if (exerciseNameLower.includes('curl') && !exerciseNameLower.includes('leg')) {
            // Generic curl (conservative estimate)
            targetWeight = Math.round(assessmentData.bench_max * 0.20);
          } else if (exerciseNameLower.includes('tricep') && exerciseNameLower.includes('pushdown')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.32);
          } else if (exerciseNameLower.includes('skull crusher')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.27);
          } else if (exerciseNameLower.includes('overhead') && exerciseNameLower.includes('tricep')) {
            targetWeight = Math.round(assessmentData.bench_max * 0.27);
          } else if (exerciseNameLower.includes('tricep') || (exerciseNameLower.includes('extension') && !exerciseNameLower.includes('leg'))) {
            targetWeight = Math.round(assessmentData.bench_max * 0.27);
          } else if (exerciseNameLower.includes('dip') && !exerciseNameLower.includes('dumbbell')) {
            targetWeight = 0; // Bodyweight
          }
          // LEG EXERCISES
          else if (exerciseNameLower.includes('squat') && exerciseNameLower.includes('barbell') && !exerciseNameLower.includes('goblet')) {
            if (exerciseNameLower.includes('front')) {
              targetWeight = Math.round(assessmentData.squat_max * 0.67);
            } else {
              targetWeight = Math.round(assessmentData.squat_max * 0.82);
            }
          } else if (exerciseNameLower.includes('goblet squat')) {
            targetWeight = Math.round(assessmentData.squat_max * 0.32);
          } else if (exerciseNameLower.includes('bulgarian') || exerciseNameLower.includes('split squat')) {
            // Per dumbbell
            targetWeight = Math.round(assessmentData.squat_max * 0.27);
          } else if (exerciseNameLower.includes('leg press')) {
            targetWeight = Math.round(assessmentData.squat_max * 1.65);
          } else if (exerciseNameLower.includes('leg extension')) {
            targetWeight = Math.round(assessmentData.squat_max * 0.40);
          } else if (exerciseNameLower.includes('leg curl') || exerciseNameLower.includes('hamstring curl')) {
            targetWeight = Math.round(assessmentData.squat_max * 0.35);
          } else if (exerciseNameLower.includes('romanian deadlift') || exerciseNameLower.includes('rdl')) {
            targetWeight = Math.round(assessmentData.deadlift_max * 0.55);
          } else if (exerciseNameLower.includes('good morning')) {
            targetWeight = Math.round(assessmentData.squat_max * 0.35);
          } else if (exerciseNameLower.includes('lunge')) {
            // Per dumbbell
            targetWeight = Math.round(assessmentData.squat_max * 0.27);
          } else if (exerciseNameLower.includes('calf raise') && exerciseNameLower.includes('standing')) {
            targetWeight = Math.round(assessmentData.squat_max * 0.90);
          } else if (exerciseNameLower.includes('calf raise') && exerciseNameLower.includes('seated')) {
            targetWeight = Math.round(assessmentData.squat_max * 0.55);
          } else if (exerciseNameLower.includes('calf raise')) {
            targetWeight = Math.round(assessmentData.squat_max * 0.90);
          } else if (exerciseNameLower.includes('hip thrust') || exerciseNameLower.includes('glute bridge')) {
            targetWeight = Math.round(assessmentData.squat_max * 0.90);
          }
          // CORE EXERCISES
          else if (exerciseNameLower.includes('plank')) {
            targetWeight = 0; // Bodyweight
            targetReps = ex.reps || 30; // Time in seconds
          } else if (exerciseNameLower.includes('cable') && (exerciseNameLower.includes('crunch') || exerciseNameLower.includes('ab'))) {
            targetWeight = Math.round(assessmentData.bench_max * 0.35);
          } else if (exerciseNameLower.includes('ab wheel') || exerciseNameLower.includes('rollout')) {
            targetWeight = 0; // Bodyweight
          } else if (exerciseNameLower.includes('hanging') || exerciseNameLower.includes('leg raise')) {
            targetWeight = 0; // Bodyweight
          } else if (exerciseNameLower.includes('crunch') || exerciseNameLower.includes('sit up') || exerciseNameLower.includes('ab')) {
            targetWeight = 0; // Usually bodyweight
          } else {
            // No match - use provided weight or 0
            targetWeight = ex.weight || 0;
          }
        } else {
          targetWeight = ex.weight || 0;
        }
      }

      // Structure sets properly for frontend
      const sets = [];
      const numSets = ex.sets || 3;

      for (let i = 1; i <= numSets; i++) {
        sets.push({
          set_number: i,
          target_weight: targetWeight,
          target_reps: targetReps,
          set_type: ex.set_type || 'standard',
        });
      }

      return {
        id: ex.id || `ex_${Math.random()}`,
        name: exerciseName,
        type: exerciseType,
        category,
        sets: sets,
        notes: ex.notes || '',
      };
    });

    console.log('\n🏋️ [Backend] After mapping, exercise count:', exercisesWithWeights.length);
    exercisesWithWeights.forEach((ex: any, idx: number) => {
      console.log(`  [${idx}] ${ex.name}:`, {
        type: ex.type,
        category: ex.category,
        sets_count: ex.sets.length,
        first_set: ex.sets[0],
      });
    });
    
    // Convert units if needed
    const weightUnit = userProfile?.weight_unit || 'kg';
    const distanceUnit = userProfile?.distance_unit || 'km';
    
    // Apply unit conversions
    const exercisesWithUnits = exercisesWithWeights.map((ex: any) => {
      const convertedSets = ex.sets.map((set: any) => {
        const convertedSet = { ...set };
        
        // Convert weight if user prefers lbs
        if (weightUnit === 'lbs' && set.target_weight && set.target_weight > 0) {
          convertedSet.target_weight = Math.round(set.target_weight * 2.20462); // kg to lbs
        }
        
        // Convert distance and speed if user prefers miles
        if (distanceUnit === 'miles') {
          if (set.distance && set.distance > 0) {
            convertedSet.distance = parseFloat((set.distance * 0.621371).toFixed(2)); // km to miles
          }
          if (set.speed && set.speed > 0) {
            convertedSet.speed = parseFloat((set.speed * 0.621371).toFixed(1)); // km/h to mph
          }
        }
        
        return convertedSet;
      });
      
      return {
        ...ex,
        sets: convertedSets,
      };
    });

    return {
      assignment_id: assignment.id,
      program_name: assignment.program.name,
      week_number: currentWeek,
      day_number: currentDay,
      name: workout.name,
      exercises: exercisesWithUnits,
      user_preferences: {
        weight_unit: weightUnit,
        distance_unit: distanceUnit,
      },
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
