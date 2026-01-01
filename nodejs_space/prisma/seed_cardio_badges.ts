import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding cardio and flexibility badges...');

  const cardioBadges = [
    // Distance Milestones
    {
      name: 'First 5K',
      description: 'Complete your first 5km run',
      icon: 'run',
      category: 'cardio',
      tier: 'bronze',
      criteria_type: 'cardio_distance_single',
      criteria_value: 5,
    },
    {
      name: '10K Achiever',
      description: 'Complete a 10km run in a single session',
      icon: 'run',
      category: 'cardio',
      tier: 'silver',
      criteria_type: 'cardio_distance_single',
      criteria_value: 10,
    },
    {
      name: 'Half Marathon',
      description: 'Complete 21km in a single session',
      icon: 'run',
      category: 'cardio',
      tier: 'gold',
      criteria_type: 'cardio_distance_single',
      criteria_value: 21,
    },
    {
      name: 'Marathon Ready',
      description: 'Complete 42km in a single session',
      icon: 'run',
      category: 'cardio',
      tier: 'platinum',
      criteria_type: 'cardio_distance_single',
      criteria_value: 42,
    },
    
    // Cumulative Distance
    {
      name: '100K Club',
      description: 'Complete 100km total cardio distance',
      icon: 'trophy',
      category: 'cardio',
      tier: 'silver',
      criteria_type: 'cardio_distance_cumulative',
      criteria_value: 100,
    },
    {
      name: '500K Club',
      description: 'Complete 500km total cardio distance',
      icon: 'trophy',
      category: 'cardio',
      tier: 'gold',
      criteria_type: 'cardio_distance_cumulative',
      criteria_value: 500,
    },
    {
      name: '1000K Club',
      description: 'Complete 1000km total cardio distance',
      icon: 'trophy',
      category: 'cardio',
      tier: 'platinum',
      criteria_type: 'cardio_distance_cumulative',
      criteria_value: 1000,
    },
    
    // Time-Based
    {
      name: 'Cardio Starter',
      description: 'Complete 30 minutes of cardio in a single session',
      icon: 'timer',
      category: 'cardio',
      tier: 'bronze',
      criteria_type: 'cardio_duration_single',
      criteria_value: 30,
    },
    {
      name: 'Endurance Builder',
      description: 'Complete 60 minutes of cardio in a single session',
      icon: 'timer',
      category: 'cardio',
      tier: 'silver',
      criteria_type: 'cardio_duration_single',
      criteria_value: 60,
    },
    {
      name: 'Iron Lungs',
      description: 'Complete 90 minutes of cardio in a single session',
      icon: 'timer',
      category: 'cardio',
      tier: 'gold',
      criteria_type: 'cardio_duration_single',
      criteria_value: 90,
    },
    {
      name: 'Cardio Marathon',
      description: 'Complete 120 minutes of cardio in a single session',
      icon: 'timer',
      category: 'cardio',
      tier: 'platinum',
      criteria_type: 'cardio_duration_single',
      criteria_value: 120,
    },
    
    // Rowing Specific
    {
      name: '5K Rower',
      description: 'Row 5000 meters in a single session',
      icon: 'rowing',
      category: 'cardio',
      tier: 'silver',
      criteria_type: 'rowing_distance',
      criteria_value: 5,
    },
    {
      name: '10K Rower',
      description: 'Row 10000 meters in a single session',
      icon: 'rowing',
      category: 'cardio',
      tier: 'gold',
      criteria_type: 'rowing_distance',
      criteria_value: 10,
    },
    {
      name: 'Rowing Machine',
      description: 'Row a half marathon distance (21km)',
      icon: 'rowing',
      category: 'cardio',
      tier: 'platinum',
      criteria_type: 'rowing_distance',
      criteria_value: 21,
    },
    
    // Frequency
    {
      name: 'Cardio Consistency',
      description: 'Complete 4 cardio sessions in a single week',
      icon: 'calendar-check',
      category: 'cardio',
      tier: 'bronze',
      criteria_type: 'cardio_weekly_frequency',
      criteria_value: 4,
    },
    {
      name: 'Cardio Devotion',
      description: 'Complete 5 cardio sessions in a single week',
      icon: 'calendar-check',
      category: 'cardio',
      tier: 'silver',
      criteria_type: 'cardio_weekly_frequency',
      criteria_value: 5,
    },
    {
      name: 'Cardio King',
      description: 'Complete 7 cardio sessions in a single week',
      icon: 'crown',
      category: 'cardio',
      tier: 'gold',
      criteria_type: 'cardio_weekly_frequency',
      criteria_value: 7,
    },
    
    // Total Sessions
    {
      name: 'Cardio Beginner',
      description: 'Complete 10 cardio sessions',
      icon: 'heart',
      category: 'cardio',
      tier: 'bronze',
      criteria_type: 'cardio_total_sessions',
      criteria_value: 10,
    },
    {
      name: 'Cardio Enthusiast',
      description: 'Complete 50 cardio sessions',
      icon: 'heart',
      category: 'cardio',
      tier: 'silver',
      criteria_type: 'cardio_total_sessions',
      criteria_value: 50,
    },
    {
      name: 'Cardio Master',
      description: 'Complete 100 cardio sessions',
      icon: 'heart',
      category: 'cardio',
      tier: 'gold',
      criteria_type: 'cardio_total_sessions',
      criteria_value: 100,
    },
    {
      name: 'Cardio Legend',
      description: 'Complete 250 cardio sessions',
      icon: 'heart',
      category: 'cardio',
      tier: 'platinum',
      criteria_type: 'cardio_total_sessions',
      criteria_value: 250,
    },
  ];

  const flexibilityBadges = [
    {
      name: 'Flexibility Starter',
      description: 'Complete your first stretching session',
      icon: 'yoga',
      category: 'flexibility',
      tier: 'bronze',
      criteria_type: 'stretch_first_session',
      criteria_value: 1,
    },
    {
      name: 'Stretch Streak',
      description: 'Complete stretching for 7 consecutive days',
      icon: 'yoga',
      category: 'flexibility',
      tier: 'silver',
      criteria_type: 'stretch_streak',
      criteria_value: 7,
    },
    {
      name: 'Flexibility Master',
      description: 'Complete stretching for 14 consecutive days',
      icon: 'yoga',
      category: 'flexibility',
      tier: 'gold',
      criteria_type: 'stretch_streak',
      criteria_value: 14,
    },
    {
      name: 'Limber Legend',
      description: 'Complete stretching for 30 consecutive days',
      icon: 'yoga',
      category: 'flexibility',
      tier: 'platinum',
      criteria_type: 'stretch_streak',
      criteria_value: 30,
    },
    {
      name: 'Total Flexibility',
      description: 'Complete 100 stretching sessions',
      icon: 'yoga',
      category: 'flexibility',
      tier: 'platinum',
      criteria_type: 'stretch_total_sessions',
      criteria_value: 100,
    },
    {
      name: 'Mobility Warrior',
      description: 'Complete 50 stretching sessions',
      icon: 'yoga',
      category: 'flexibility',
      tier: 'gold',
      criteria_type: 'stretch_total_sessions',
      criteria_value: 50,
    },
    {
      name: 'Warmup Champion',
      description: 'Add warmup to 20 workouts',
      icon: 'fire',
      category: 'flexibility',
      tier: 'bronze',
      criteria_type: 'warmup_count',
      criteria_value: 20,
    },
    {
      name: 'Recovery Pro',
      description: 'Add cooldown to 20 workouts',
      icon: 'ice',
      category: 'flexibility',
      tier: 'bronze',
      criteria_type: 'cooldown_count',
      criteria_value: 20,
    },
  ];

  const allBadges = [...cardioBadges, ...flexibilityBadges];

  // Insert badges
  for (const badge of allBadges) {
    try {
      const existing = await prisma.badges.findFirst({
        where: { name: badge.name },
      });

      if (!existing) {
        await prisma.badges.create({
          data: badge,
        });
        console.log(`✓ Added badge: ${badge.name} (${badge.tier})`);
      } else {
        console.log(`⚠ Skipped: ${badge.name} (already exists)`);
      }
    } catch (error) {
      console.error(`❌ Failed to add badge: ${badge.name}`, error);
    }
  }

  console.log('\n✅ Cardio and flexibility badges seeded successfully!');
  console.log(`Total badges added: ${allBadges.length}`);
  console.log(`  - Cardio badges: ${cardioBadges.length}`);
  console.log(`  - Flexibility badges: ${flexibilityBadges.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
