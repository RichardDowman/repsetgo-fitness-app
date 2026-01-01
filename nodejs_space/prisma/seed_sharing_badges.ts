import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding sharing badges...');

  const sharingBadges = [
    {
      id: 'badge_first_share',
      name: 'Inspiration Station',
      description: 'Share your first achievement on social media',
      icon: 'share',
      category: 'social',
      tier: 'bronze',
      criteria_type: 'social_share_count',
      criteria_value: 1,
    },
    {
      id: 'badge_social_butterfly',
      name: 'Social Butterfly',
      description: 'Share 10 achievements on social media',
      icon: 'share-social',
      category: 'social',
      tier: 'silver',
      criteria_type: 'social_share_count',
      criteria_value: 10,
    },
    {
      id: 'badge_influencer',
      name: 'Fitness Influencer',
      description: 'Share 50 achievements on social media',
      icon: 'megaphone',
      category: 'social',
      tier: 'gold',
      criteria_type: 'social_share_count',
      criteria_value: 50,
    },
    {
      id: 'badge_viral',
      name: 'Going Viral',
      description: 'Share 100 achievements on social media',
      icon: 'trending-up',
      category: 'social',
      tier: 'platinum',
      criteria_type: 'social_share_count',
      criteria_value: 100,
    },
    {
      id: 'badge_brand_ambassador',
      name: 'Brand Ambassador',
      description: 'Share 250 achievements on social media',
      icon: 'star',
      category: 'social',
      tier: 'diamond',
      criteria_type: 'social_share_count',
      criteria_value: 250,
    },
  ];

  for (const badge of sharingBadges) {
    await prisma.badges.upsert({
      where: { id: badge.id },
      update: badge,
      create: badge,
    });
    console.log(`✓ Badge created: ${badge.name}`);
  }

  console.log('\nSharing badges seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
