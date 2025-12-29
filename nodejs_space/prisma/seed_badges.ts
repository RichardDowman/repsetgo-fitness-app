import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedBadges() {
  console.log('🎖️  Seeding badges...');

  const badges = [
    // ORIGINAL 10 ACHIEVEMENT BADGES FROM SPEC
    {
      name: 'First Workout',
      description: 'Complete your first workout',
      icon: 'barbell-bronze',
      category: 'milestone',
      tier: 'bronze',
      criteria_type: 'workout_count',
      criteria_value: 1,
    },
    {
      name: 'Week Warrior',
      description: 'Log workouts for 7 consecutive days',
      icon: 'flame-silver',
      category: 'streak',
      tier: 'silver',
      criteria_type: 'streak_days',
      criteria_value: 7,
    },
    {
      name: 'Month Master',
      description: 'Log workouts for 30 consecutive days',
      icon: 'flame-gold',
      category: 'streak',
      tier: 'gold',
      criteria_type: 'streak_days',
      criteria_value: 30,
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
      name: 'PR Crusher',
      description: 'Set 10 personal records',
      icon: 'lightning-gold',
      category: 'strength',
      tier: 'gold',
      criteria_type: 'pr_count',
      criteria_value: 10,
    },
    {
      name: 'Heavy Lifter',
      description: 'Lift 1000kg total in single workout',
      icon: 'muscle-platinum',
      category: 'strength',
      tier: 'platinum',
      criteria_type: 'workout_volume',
      criteria_value: 1000,
    },
    {
      name: 'Cardio King',
      description: 'Complete 50 cardio sessions',
      icon: 'runner-gold',
      category: 'cardio',
      tier: 'gold',
      criteria_type: 'cardio_count',
      criteria_value: 50,
    },
    {
      name: 'Early Bird',
      description: 'Complete 20 morning workouts (before 9am)',
      icon: 'crown-silver',
      category: 'consistency',
      tier: 'silver',
      criteria_type: 'morning_workout_count',
      criteria_value: 20,
    },
    {
      name: 'Progress Tracker',
      description: 'Log 10 body measurements',
      icon: 'calendar-bronze',
      category: 'tracking',
      tier: 'bronze',
      criteria_type: 'measurement_count',
      criteria_value: 10,
    },
    {
      name: 'Goal Getter',
      description: 'Complete 5 goals',
      icon: 'trophy-silver',
      category: 'goals',
      tier: 'silver',
      criteria_type: 'completed_goals',
      criteria_value: 5,
    },
    // NEW: 50TH BADGE - CONSISTENCY KING 👑
    {
      name: 'Consistency King',
      description: 'Maintain 4+ workouts per week for 12 consecutive weeks',
      icon: 'crown-platinum',
      category: 'consistency',
      tier: 'platinum',
      criteria_type: 'weekly_consistency',
      criteria_value: 12,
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

  console.log(`✅ Successfully seeded ${badges.length} achievement badges!`);
  console.log('🏆 Original 10 Achievement Badges:');
  console.log('  1. First Workout - Complete your first workout');
  console.log('  2. Week Warrior - 7 day streak');
  console.log('  3. Month Master - 30 day streak');
  console.log('  4. Century Club - 100 workouts');
  console.log('  5. PR Crusher - 10 personal records');
  console.log('  6. Heavy Lifter - 1000kg in single workout');
  console.log('  7. Cardio King - 50 cardio sessions');
  console.log('  8. Early Bird - 20 morning workouts');
  console.log('  9. Progress Tracker - 10 body measurements');
  console.log('  10. Goal Getter - Complete 5 goals');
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
