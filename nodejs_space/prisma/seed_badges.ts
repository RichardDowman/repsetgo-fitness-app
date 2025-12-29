import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedBadges() {
  console.log('🎖️  Seeding badges...');

  const badges = [
    // WORKOUT MILESTONE BADGES
    {
      name: 'First Rep',
      description: 'Complete your first workout',
      icon: 'barbell-bronze',
      category: 'milestone',
      tier: 'bronze',
      criteria_type: 'workout_count',
      criteria_value: 1,
    },
    {
      name: '10 Strong',
      description: 'Complete 10 total workouts',
      icon: 'muscle-bronze',
      category: 'milestone',
      tier: 'bronze',
      criteria_type: 'workout_count',
      criteria_value: 10,
    },
    {
      name: '25 Club',
      description: 'Complete 25 total workouts',
      icon: 'muscle-silver',
      category: 'milestone',
      tier: 'silver',
      criteria_type: 'workout_count',
      criteria_value: 25,
    },
    {
      name: 'Half Century',
      description: 'Complete 50 total workouts',
      icon: 'trophy-silver',
      category: 'milestone',
      tier: 'silver',
      criteria_type: 'workout_count',
      criteria_value: 50,
    },
    {
      name: 'Century Club',
      description: 'Complete 100 total workouts',
      icon: 'trophy-gold',
      category: 'milestone',
      tier: 'gold',
      criteria_type: 'workout_count',
      criteria_value: 100,
    },
    {
      name: 'Elite 250',
      description: 'Complete 250 total workouts',
      icon: 'crown-gold',
      category: 'milestone',
      tier: 'gold',
      criteria_type: 'workout_count',
      criteria_value: 250,
    },
    {
      name: 'Legend',
      description: 'Complete 500 total workouts',
      icon: 'crown-platinum',
      category: 'milestone',
      tier: 'platinum',
      criteria_type: 'workout_count',
      criteria_value: 500,
    },

    // STREAK BADGES
    {
      name: 'Getting Started',
      description: 'Workout 3 days in a row',
      icon: 'flame-bronze',
      category: 'streak',
      tier: 'bronze',
      criteria_type: 'streak_days',
      criteria_value: 3,
    },
    {
      name: 'On Fire',
      description: 'Workout 7 days in a row',
      icon: 'flame-silver',
      category: 'streak',
      tier: 'silver',
      criteria_type: 'streak_days',
      criteria_value: 7,
    },
    {
      name: 'Unstoppable',
      description: 'Workout 14 days in a row',
      icon: 'flame-gold',
      category: 'streak',
      tier: 'gold',
      criteria_type: 'streak_days',
      criteria_value: 14,
    },
    {
      name: 'Inferno',
      description: 'Workout 30 days in a row',
      icon: 'flame-platinum',
      category: 'streak',
      tier: 'platinum',
      criteria_type: 'streak_days',
      criteria_value: 30,
    },

    // CONSISTENCY BADGES
    {
      name: 'Dedicated',
      description: 'Workout 3 times per week for 4 weeks',
      icon: 'calendar-bronze',
      category: 'consistency',
      tier: 'bronze',
      criteria_type: 'weekly_frequency',
      criteria_value: 3,
    },
    {
      name: 'Committed',
      description: 'Workout 4 times per week for 8 weeks',
      icon: 'calendar-silver',
      category: 'consistency',
      tier: 'silver',
      criteria_type: 'weekly_frequency',
      criteria_value: 4,
    },
    {
      name: 'Relentless',
      description: 'Workout 5 times per week for 12 weeks',
      icon: 'calendar-gold',
      category: 'consistency',
      tier: 'gold',
      criteria_type: 'weekly_frequency',
      criteria_value: 5,
    },

    // STRENGTH BADGES (PR)
    {
      name: 'PR Breaker',
      description: 'Break your first personal record',
      icon: 'lightning-bronze',
      category: 'strength',
      tier: 'bronze',
      criteria_type: 'pr_count',
      criteria_value: 1,
    },
    {
      name: 'Power Surge',
      description: 'Break 5 personal records',
      icon: 'lightning-silver',
      category: 'strength',
      tier: 'silver',
      criteria_type: 'pr_count',
      criteria_value: 5,
    },
    {
      name: 'Beast Mode',
      description: 'Break 10 personal records',
      icon: 'lightning-gold',
      category: 'strength',
      tier: 'gold',
      criteria_type: 'pr_count',
      criteria_value: 10,
    },
    {
      name: 'Titan',
      description: 'Break 25 personal records',
      icon: 'lightning-platinum',
      category: 'strength',
      tier: 'platinum',
      criteria_type: 'pr_count',
      criteria_value: 25,
    },

    // BIG 3 EXERCISE BADGES
    {
      name: 'Squat Novice',
      description: 'Record your first squat workout',
      icon: 'squat-bronze',
      category: 'exercise',
      tier: 'bronze',
      criteria_type: 'exercise_completion',
      criteria_value: 1,
    },
    {
      name: 'Squat Master',
      description: 'Complete 50 squat workouts',
      icon: 'squat-gold',
      category: 'exercise',
      tier: 'gold',
      criteria_type: 'exercise_completion',
      criteria_value: 50,
    },
    {
      name: 'Deadlift Beginner',
      description: 'Record your first deadlift workout',
      icon: 'deadlift-bronze',
      category: 'exercise',
      tier: 'bronze',
      criteria_type: 'exercise_completion',
      criteria_value: 1,
    },
    {
      name: 'Deadlift Expert',
      description: 'Complete 50 deadlift workouts',
      icon: 'deadlift-gold',
      category: 'exercise',
      tier: 'gold',
      criteria_type: 'exercise_completion',
      criteria_value: 50,
    },

    // CARDIO BADGES
    {
      name: 'Cardio Starter',
      description: 'Complete your first cardio session',
      icon: 'runner-bronze',
      category: 'cardio',
      tier: 'bronze',
      criteria_type: 'cardio_count',
      criteria_value: 1,
    },
    {
      name: 'Endurance Athlete',
      description: 'Complete 25 cardio sessions',
      icon: 'runner-silver',
      category: 'cardio',
      tier: 'silver',
      criteria_type: 'cardio_count',
      criteria_value: 25,
    },
    {
      name: 'Cardio Machine',
      description: 'Complete 50 cardio sessions',
      icon: 'runner-gold',
      category: 'cardio',
      tier: 'gold',
      criteria_type: 'cardio_count',
      criteria_value: 50,
    },
  ];

  for (const badge of badges) {
    // Check if badge exists by name
    const existing = await prisma.badges.findFirst({
      where: { name: badge.name },
    });

    if (existing) {
      // Update existing badge
      await prisma.badges.update({
        where: { id: existing.id },
        data: badge,
      });
    } else {
      // Create new badge
      await prisma.badges.create({
        data: badge,
      });
    }
  }

  console.log(`✅ Successfully seeded ${badges.length} badges!`);
  console.log('Badge categories:');
  console.log('  - Milestone (workout counts)');
  console.log('  - Streak (consecutive days)');
  console.log('  - Consistency (weekly frequency)');
  console.log('  - Strength (personal records)');
  console.log('  - Exercise (specific lifts)');
  console.log('  - Cardio (endurance training)');
}

async function main() {
  try {
    await seedBadges();
  } catch (error) {
    console.error('❌ Error seeding badges:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
