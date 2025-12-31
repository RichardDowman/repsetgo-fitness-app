import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';

@Injectable()
export class GoalsService {
  private readonly logger = new Logger(GoalsService.name);

  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateGoalDto) {
    return this.prisma.goals.create({
      data: {
        user_id: userId,
        type: dto.type,
        title: dto.title,
        description: dto.description,
        target_value: dto.target_value,
        unit: dto.unit,
        start_date: dto.start_date ? new Date(dto.start_date) : new Date(),
        end_date: dto.end_date ? new Date(dto.end_date) : null,
        metadata: dto.metadata || {},
      },
    });
  }

  async findAll(userId: string, status?: string) {
    const where: any = { user_id: userId };
    if (status) {
      where.status = status;
    }

    return this.prisma.goals.findMany({
      where,
      include: {
        badge: true,
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    return this.prisma.goals.findFirst({
      where: { id, user_id: userId },
      include: {
        badge: true,
      },
    });
  }

  async update(id: string, userId: string, dto: UpdateGoalDto) {
    const updateData: any = {
      updated_at: new Date(),
    };

    if (dto.current_value !== undefined) {
      updateData.current_value = dto.current_value;
    }
    if (dto.status) {
      updateData.status = dto.status;
    }

    return this.prisma.goals.update({
      where: { id },
      data: updateData,
    });
  }

  async delete(id: string, userId: string) {
    return this.prisma.goals.delete({
      where: { id },
    });
  }

  // Auto-update goal progress based on workout completion, PRs, body measurements, etc.
  async updateGoalProgress(userId: string) {
    const activeGoals = await this.findAll(userId, 'active');
    const completedGoals: any[] = [];

    for (const goal of activeGoals) {
      let newValue = goal.current_value;

      try {
        switch (goal.type) {
          case 'workout_frequency':
            // Count workouts in the current period (weekly by default)
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            
            const workoutCount = await this.prisma.workouts.count({
              where: {
                user_id: userId,
                date: {
                  gte: weekAgo,
                },
              },
            });
            
            newValue = workoutCount;
            break;

          case 'strength_pr':
          case 'custom':
            // Auto-detect exercise from goal title and find max weight
            const exerciseName = this.extractExerciseName(goal.title);
            if (exerciseName) {
              // Get starting value from metadata if it exists
              const startingValue = (goal.metadata as any)?.starting_value || 0;
              
              // Check Personal Records first
              const pr = await this.prisma.personal_records.findFirst({
                where: {
                  user_id: userId,
                  exercise_name: {
                    contains: exerciseName,
                    mode: 'insensitive',
                  },
                },
                orderBy: { value: 'desc' },
              });

              if (pr) {
                newValue = pr.value;
              } else {
                // Fall back to checking workout exercises AFTER goal start date
                const workouts = await this.prisma.workouts.findMany({
                  where: {
                    user_id: userId,
                    date: {
                      gte: goal.start_date, // Only check workouts AFTER goal was created
                    },
                  },
                  include: {
                    exercises: {
                      where: {
                        exercise_name: {
                          contains: exerciseName,
                          mode: 'insensitive',
                        },
                      },
                    },
                  },
                  orderBy: { date: 'desc' },
                  take: 50,
                });

                // Find maximum weight across all sets
                let maxWeight = startingValue; // Start from the baseline
                for (const workout of workouts) {
                  for (const exercise of workout.exercises) {
                    const sets = exercise.sets as any[];
                    if (Array.isArray(sets)) {
                      for (const set of sets) {
                        if (set.weight && parseFloat(set.weight) > maxWeight) {
                          maxWeight = parseFloat(set.weight);
                        }
                      }
                    }
                  }
                }
                
                newValue = maxWeight;
              }
            }
            break;

          case 'weight_target':
            // Get latest body weight measurement
            const latestWeight = await this.prisma.body_measurements.findFirst({
              where: {
                user_id: userId,
                weight: { not: null },
              },
              orderBy: { date: 'desc' },
            });

            if (latestWeight && latestWeight.weight) {
              // For weight loss goals, calculate difference from start
              const startWeight = (goal.metadata as any)?.start_weight || latestWeight.weight;
              
              if (goal.title.toLowerCase().includes('lose')) {
                // Weight lost = start weight - current weight
                newValue = Math.max(0, startWeight - latestWeight.weight);
              } else if (goal.title.toLowerCase().includes('gain')) {
                // Weight gained = current weight - start weight
                newValue = Math.max(0, latestWeight.weight - startWeight);
              } else {
                // Just use current weight
                newValue = latestWeight.weight;
              }
            }
            break;

          case 'nutrition_target':
            // Track nutrition goals (e.g., daily protein, calories)
            const today = new Date();
            const startOfToday = new Date(today);
            startOfToday.setHours(0, 0, 0, 0);
            const endOfToday = new Date(today);
            endOfToday.setHours(23, 59, 59, 999);

            const todayMeals = await this.prisma.meals.findMany({
              where: {
                user_id: userId,
                date: {
                  gte: startOfToday,
                  lte: endOfToday,
                },
              },
              include: {
                meal_foods: true,
              },
            });

            let totalNutrition = {
              calories: 0,
              protein: 0,
              carbs: 0,
              fats: 0,
            };

            todayMeals.forEach((meal: any) => {
              meal.meal_foods.forEach((food: any) => {
                totalNutrition.calories += food.calories * food.servings;
                totalNutrition.protein += food.protein * food.servings;
                totalNutrition.carbs += food.carbs * food.servings;
                totalNutrition.fats += food.fats * food.servings;
              });
            });

            // Determine which nutrition metric to track based on goal title
            if (goal.title.toLowerCase().includes('protein')) {
              newValue = totalNutrition.protein;
            } else if (goal.title.toLowerCase().includes('calorie')) {
              newValue = totalNutrition.calories;
            } else if (goal.title.toLowerCase().includes('carb')) {
              newValue = totalNutrition.carbs;
            } else if (goal.title.toLowerCase().includes('fat')) {
              newValue = totalNutrition.fats;
            } else {
              // Default to calories
              newValue = totalNutrition.calories;
            }
            break;

          case 'streak':
            // Get current workout streak from user profile
            const user = await this.prisma.users.findUnique({
              where: { id: userId },
              select: { current_streak: true },
            });

            if (user) {
              newValue = user.current_streak;
            }
            break;

          case 'distance_target':
            // Sum distance from cardio workouts in the period
            const startDate = goal.start_date;
            const endDate = goal.end_date || new Date();

            const cardioWorkouts = await this.prisma.workouts.findMany({
              where: {
                user_id: userId,
                date: {
                  gte: startDate,
                  lte: endDate,
                },
              },
              include: {
                exercises: true,
              },
            });

            let totalDistance = 0;
            for (const workout of cardioWorkouts) {
              for (const exercise of workout.exercises) {
                // Check if exercise has distance data
                const sets = exercise.sets as any[];
                for (const set of sets) {
                  if (set.distance) {
                    totalDistance += set.distance;
                  }
                }
              }
            }

            newValue = totalDistance;
            break;

          default:
            this.logger.warn(`Unknown goal type: ${goal.type}`);
        }

        // Check if goal is completed
        const isCompleted = newValue >= goal.target_value;
        const newStatus = isCompleted ? 'completed' : 'active';
        const wasJustCompleted = isCompleted && goal.status !== 'completed';

        // Only update if value has changed
        if (newValue !== goal.current_value || newStatus !== goal.status) {
          const updatedGoal = await this.update(goal.id, userId, {
            current_value: newValue,
            status: newStatus,
          });

          this.logger.log(
            `Updated goal "${goal.title}" for user ${userId}: ${goal.current_value} → ${newValue} (target: ${goal.target_value})`,
          );

          // Track newly completed goals for celebration
          if (wasJustCompleted) {
            completedGoals.push(updatedGoal);
            this.logger.log(`🎉 Goal COMPLETED: ${goal.title}`);
          }
        }

        // Award badge if goal has associated badge and is completed
        if (isCompleted && goal.badge_id && wasJustCompleted) {
          await this.prisma.user_badges.create({
            data: {
              user_id: userId,
              badge_id: goal.badge_id,
              goal_id: goal.id,
            },
          });

          this.logger.log(`Awarded badge for completed goal: ${goal.title}`);
        }
      } catch (error) {
        this.logger.error(
          `Failed to update progress for goal ${goal.id}: ${error.message}`,
        );
      }
    }

    return completedGoals;
  }

  // Helper method to extract exercise name from goal title
  private extractExerciseName(title: string): string | null {
    const lowerTitle = title.toLowerCase();
    
    // Common exercises - check for these keywords
    const exerciseKeywords = [
      'bench', // Matches: Bench Press, Flat Bench, Incline Bench, etc.
      'squat',
      'deadlift',
      'overhead press',
      'barbell row',
      'pull up',
      'chin up',
      'dumbbell press',
      'leg press',
      'bicep curl',
      'tricep extension',
      'row',
      'press',
      'curl',
      'extension',
    ];

    for (const keyword of exerciseKeywords) {
      if (lowerTitle.includes(keyword)) {
        this.logger.log(`Extracted exercise keyword "${keyword}" from goal title: ${title}`);
        return keyword;
      }
    }

    // Try to extract from pattern like "Lift 100kg on bench"
    const match = lowerTitle.match(
      /(?:lift|achieve|hit|reach|do)\s+\d+\s*kg\s+(?:on|in|for)\s+(\w+(?:\s+\w+)?)/,
    );
    if (match) {
      this.logger.log(`Extracted exercise "${match[1]}" from pattern in goal title: ${title}`);
      return match[1];
    }

    this.logger.warn(`Could not extract exercise name from goal title: ${title}`);
    return null;
  }

  // Manual Progress Entry
  async logManualProgress(goalId: string, userId: string, progress: number, notes?: string) {
    const goal = await this.findOne(goalId, userId);
    if (!goal) {
      throw new Error('Goal not found');
    }

    const newCurrentValue = goal.current_value + progress;
    
    // Update goal with new progress
    const updatedGoal = await this.prisma.goals.update({
      where: { id: goalId },
      data: {
        current_value: newCurrentValue,
        updated_at: new Date(),
      },
    });

    // Check if goal is completed
    if (newCurrentValue >= goal.target_value && goal.status !== 'completed') {
      await this.prisma.goals.update({
        where: { id: goalId },
        data: {
          status: 'completed',
        },
      });

      this.logger.log(`Goal ${goalId} completed by manual progress entry!`);
    }

    this.logger.log(
      `Manual progress logged for goal ${goalId}: +${progress} (new total: ${newCurrentValue}/${goal.target_value})`,
    );

    return updatedGoal;
  }

  // Goal Templates
  async getGoalTemplates() {
    return [
      // Strength Goals
      {
        id: 'bench-100',
        title: 'Bench Press 100kg',
        type: 'strength_pr',
        target_value: 100,
        unit: 'kg',
        description: 'Bench press 100kg for 1 rep',
        category: 'strength',
        icon: 'barbell',
      },
      {
        id: 'squat-140',
        title: 'Squat 140kg',
        type: 'strength_pr',
        target_value: 140,
        unit: 'kg',
        description: 'Squat 140kg for 1 rep',
        category: 'strength',
        icon: 'squat',
      },
      {
        id: 'deadlift-180',
        title: 'Deadlift 180kg',
        type: 'strength_pr',
        target_value: 180,
        unit: 'kg',
        description: 'Deadlift 180kg for 1 rep',
        category: 'strength',
        icon: 'deadlift',
      },
      {
        id: 'pullup-10',
        title: 'First 10 Pull-ups',
        type: 'bodyweight',
        target_value: 10,
        unit: 'reps',
        description: 'Complete 10 consecutive pull-ups',
        category: 'bodyweight',
        icon: 'muscle',
      },
      {
        id: 'pushup-50',
        title: '50 Push-ups',
        type: 'bodyweight',
        target_value: 50,
        unit: 'reps',
        description: 'Complete 50 consecutive push-ups',
        category: 'bodyweight',
        icon: 'muscle',
      },
      // Frequency Goals
      {
        id: 'workout-3x',
        title: 'Workout 3x per Week',
        type: 'workout_frequency',
        target_value: 3,
        unit: 'workouts',
        description: 'Complete 3 workouts every week',
        category: 'consistency',
        icon: 'calendar',
      },
      {
        id: 'workout-5x',
        title: 'Workout 5x per Week',
        type: 'workout_frequency',
        target_value: 5,
        unit: 'workouts',
        description: 'Complete 5 workouts every week',
        category: 'consistency',
        icon: 'calendar',
      },
      {
        id: 'streak-30',
        title: '30 Day Streak',
        type: 'streak',
        target_value: 30,
        unit: 'days',
        description: 'Maintain a 30-day workout streak',
        category: 'consistency',
        icon: 'flame',
      },
      // Weight Goals
      {
        id: 'lose-5kg',
        title: 'Lose 5kg',
        type: 'weight_target',
        target_value: 5,
        unit: 'kg',
        description: 'Lose 5 kilograms',
        category: 'weight',
        icon: 'trophy',
      },
      {
        id: 'lose-10kg',
        title: 'Lose 10kg',
        type: 'weight_target',
        target_value: 10,
        unit: 'kg',
        description: 'Lose 10 kilograms',
        category: 'weight',
        icon: 'trophy',
      },
      {
        id: 'gain-5kg',
        title: 'Gain 5kg Muscle',
        type: 'weight_target',
        target_value: 5,
        unit: 'kg',
        description: 'Gain 5 kilograms of muscle',
        category: 'weight',
        icon: 'muscle',
      },
      // Volume Goals
      {
        id: 'total-50k',
        title: 'Lift 50,000kg Total',
        type: 'total_volume',
        target_value: 50000,
        unit: 'kg',
        description: 'Lift 50,000kg total volume',
        category: 'volume',
        icon: 'barbell',
      },
    ];
  }

  // Smart Suggestions
  async getSmartSuggestions(userId: string) {
    const suggestions = [];

    // Get user's workout history
    const recentWorkouts = await this.prisma.workouts.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: 10,
      include: {
        exercises: true,
      },
    });

    if (recentWorkouts.length === 0) {
      // New user suggestions
      return [
        {
          title: 'Complete Your First 10 Workouts',
          type: 'workout_frequency',
          target_value: 10,
          unit: 'workouts',
          reason: 'Build a strong foundation',
          priority: 'high',
        },
        {
          title: 'Establish a 7-Day Streak',
          type: 'streak',
          target_value: 7,
          unit: 'days',
          reason: 'Build consistency',
          priority: 'high',
        },
      ];
    }

    // Analyze workout patterns
    const exerciseFrequency: { [key: string]: number } = {};
    const exerciseMaxWeight: { [key: string]: number } = {};

    recentWorkouts.forEach((workout: any) => {
      workout.exercises.forEach((exercise: any) => {
        const name = exercise.exercise_name.toLowerCase();
        exerciseFrequency[name] = (exerciseFrequency[name] || 0) + 1;

        // Find max weight for this exercise (sets are stored as JSON)
        const sets = Array.isArray(exercise.sets) ? exercise.sets : [];
        sets.forEach((set: any) => {
          if (set.weight > 0) {
            if (!exerciseMaxWeight[name] || set.weight > exerciseMaxWeight[name]) {
              exerciseMaxWeight[name] = set.weight;
            }
          }
        });
      });
    });

    // Find most frequent exercises
    const sortedExercises = Object.entries(exerciseFrequency).sort((a, b) => b[1] - a[1]);

    // Suggest goals for top 3 exercises
    for (let i = 0; i < Math.min(3, sortedExercises.length); i++) {
      const [exerciseName, frequency] = sortedExercises[i];
      const currentMax = exerciseMaxWeight[exerciseName] || 0;

      if (currentMax > 0) {
        // Suggest 10% increase
        const suggestedTarget = Math.round(currentMax * 1.1);
        suggestions.push({
          title: `${exerciseName.charAt(0).toUpperCase() + exerciseName.slice(1)}: ${suggestedTarget}kg`,
          type: 'strength_pr',
          target_value: suggestedTarget,
          unit: 'kg',
          reason: `You've been training ${exerciseName} consistently. Current best: ${currentMax}kg`,
          priority: 'medium',
          current_value: currentMax,
        });
      }
    }

    // Suggest consistency goal if user is active
    const workoutCountLastMonth = recentWorkouts.length;
    if (workoutCountLastMonth < 12) {
      suggestions.push({
        title: 'Workout 3x per Week',
        type: 'workout_frequency',
        target_value: 3,
        unit: 'workouts',
        reason: 'Increase training frequency for better results',
        priority: 'high',
      });
    }

    // Suggest volume goal
    let totalVolume = 0;
    recentWorkouts.forEach((workout: any) => {
      workout.exercises.forEach((exercise: any) => {
        const sets = Array.isArray(exercise.sets) ? exercise.sets : [];
        sets.forEach((set: any) => {
          totalVolume += (set.weight || 0) * (set.reps || 0);
        });
      });
    });

    if (totalVolume > 0) {
      const suggestedVolume = Math.round(totalVolume * 2); // Double the recent volume
      suggestions.push({
        title: `Lift ${suggestedVolume.toLocaleString()}kg Total Volume`,
        type: 'total_volume',
        target_value: suggestedVolume,
        unit: 'kg',
        reason: `Push your limits beyond your recent ${totalVolume.toLocaleString()}kg`,
        priority: 'low',
      });
    }

    return suggestions.slice(0, 5); // Return top 5 suggestions
  }

  // Goals Approaching Deadline
  async getGoalsApproachingDeadline(userId: string, daysThreshold: number = 7) {
    const activeGoals = await this.findAll(userId, 'active');
    const now = new Date();
    const thresholdDate = new Date(now.getTime() + daysThreshold * 24 * 60 * 60 * 1000);

    const approachingGoals = activeGoals.filter((goal) => {
      if (!goal.end_date) return false;
      const endDate = new Date(goal.end_date);
      return endDate <= thresholdDate && endDate > now;
    });

    return approachingGoals.map((goal) => {
      const endDate = new Date(goal.end_date!); // Non-null assertion since filter ensures it exists
      const daysLeft = Math.ceil((endDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
      const progressPercent = goal.target_value > 0 ? (goal.current_value / goal.target_value) * 100 : 0;

      return {
        ...goal,
        daysLeft,
        progressPercent: Math.round(progressPercent),
        urgency: daysLeft <= 3 ? 'high' : daysLeft <= 5 ? 'medium' : 'low',
      };
    });
  }
}
