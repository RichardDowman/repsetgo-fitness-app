import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding streak badges...');

  const streakBadges = [
    {
      name: 'Monthly Warrior',
      description: 'Hit your weekly workout goal for 4 consecutive weeks',
      icon: 'fire',
      category: 'consistency',
      tier: 'bronze',
      criteria_type: 'weekly_streak',
      criteria_value: 4,
    },
    {
      name: 'Quarter Champion',
      description: 'Maintained consistency for 12 weeks straight',
      icon: 'trophy-variant',
      category: 'consistency',
      tier: 'silver',
      criteria_type: 'weekly_streak',
      criteria_value: 12,
    },
    {
      name: 'Half Year Hero',
      description: 'Six months of unwavering dedication',
      icon: 'medal',
      category: 'consistency',
      tier: 'gold',
      criteria_type: 'weekly_streak',
      criteria_value: 26,
    },
    {
      name: 'Consistent Champion',
      description: 'A full year of hitting your weekly goals',
      icon: 'crown',
      category: 'consistency',
      tier: 'platinum',
      criteria_type: 'weekly_streak',
      criteria_value: 52,
    },
    {
      name: 'Century Club',
      description: 'Elite status: 100 weeks of consistent training',
      icon: 'star-circle',
      category: 'consistency',
      tier: 'platinum',
      criteria_type: 'weekly_streak',
      criteria_value: 100,
    },
  ];

  for (const badge of streakBadges) {
    const existing = await prisma.badges.findFirst({
      where: { name: badge.name },
    });

    if (!existing) {
      await prisma.badges.create({
        data: badge,
      });
      console.log(`✅ Created badge: ${badge.name}`);
    } else {
      console.log(`⏭️  Badge already exists: ${badge.name}`);
    }
  }

  console.log('✅ Streak badges seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
