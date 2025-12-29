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
                // Fall back to checking workout exercises
                const workouts = await this.prisma.workouts.findMany({
                  where: {
                    user_id: userId,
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
                let maxWeight = 0;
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
                
                if (maxWeight > 0) {
                  newValue = maxWeight;
                }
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
}
