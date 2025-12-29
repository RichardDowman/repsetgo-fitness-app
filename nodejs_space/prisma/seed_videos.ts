import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedVideos() {
  console.log('🎥 Seeding PT videos...');

  // First, ensure we have a PT admin
  let ptAdmin = await prisma.pt_admins.findFirst();
  
  if (!ptAdmin) {
    ptAdmin = await prisma.pt_admins.create({
      data: {
        email: 'coach@repsetgo.com',
        name: 'RepSetGo Coach',
        password_hash: 'placeholder', // Not used for seeding
      },
    });
    console.log('✅ Created PT Admin');
  }

  const videos = [
    // CHEST EXERCISES
    {
      title: 'Perfect Barbell Bench Press Form',
      description: 'Learn proper bench press technique for maximum chest activation and safety',
      video_url: 'https://www.youtube.com/watch?v=rT7DgCr-3pg',
      thumbnail_url: 'https://img.youtube.com/vi/rT7DgCr-3pg/maxresdefault.jpg',
      tags: ['chest', 'barbell', 'compound', 'beginner-friendly'],
      skill_levels: ['beginner', 'intermediate', 'advanced'],
    },
    {
      title: 'Dumbbell Chest Flyes Tutorial',
      description: 'Master the chest fly movement for optimal pec isolation',
      video_url: 'https://www.youtube.com/watch?v=eozdVDA78K0',
      thumbnail_url: 'https://img.youtube.com/vi/eozdVDA78K0/maxresdefault.jpg',
      tags: ['chest', 'dumbbell', 'isolation', 'intermediate'],
      skill_levels: ['beginner', 'intermediate', 'advanced'],
    },
    
    // BACK EXERCISES
    {
      title: 'Deadlift Form Guide',
      description: 'Complete deadlift tutorial covering setup, execution, and common mistakes',
      video_url: 'https://www.youtube.com/watch?v=op9kVnSso6Q',
      thumbnail_url: 'https://img.youtube.com/vi/op9kVnSso6Q/maxresdefault.jpg',
      tags: ['back', 'legs', 'barbell', 'compound', 'powerlifting'],
      skill_levels: ['intermediate', 'advanced'],
    },
    {
      title: 'Pull-Up Progression',
      description: 'From assisted to weighted pull-ups - complete progression guide',
      video_url: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
      thumbnail_url: 'https://img.youtube.com/vi/eGo4IYlbE5g/maxresdefault.jpg',
      tags: ['back', 'bodyweight', 'compound', 'calisthenics'],
      skill_levels: ['beginner', 'intermediate', 'advanced'],
    },
    
    // LEGS EXERCISES
    {
      title: 'Squat Fundamentals',
      description: 'Perfect your squat technique for leg development and injury prevention',
      video_url: 'https://www.youtube.com/watch?v=ultWZbUMPL8',
      thumbnail_url: 'https://img.youtube.com/vi/ultWZbUMPL8/maxresdefault.jpg',
      tags: ['legs', 'quads', 'barbell', 'compound', 'powerlifting'],
      skill_levels: ['beginner', 'intermediate', 'advanced'],
    },
    {
      title: 'Bulgarian Split Squats',
      description: 'Unilateral leg training for balanced lower body development',
      video_url: 'https://www.youtube.com/watch?v=2C-uNgKwPLE',
      thumbnail_url: 'https://img.youtube.com/vi/2C-uNgKwPLE/maxresdefault.jpg',
      tags: ['legs', 'quads', 'glutes', 'dumbbell', 'unilateral'],
      skill_levels: ['intermediate', 'advanced'],
    },
    
    // SHOULDERS EXERCISES
    {
      title: 'Overhead Press Technique',
      description: 'Build strong shoulders with proper overhead pressing form',
      video_url: 'https://www.youtube.com/watch?v=2yjwXTZQDDI',
      thumbnail_url: 'https://img.youtube.com/vi/2yjwXTZQDDI/maxresdefault.jpg',
      tags: ['shoulders', 'barbell', 'compound', 'strength'],
      skill_levels: ['beginner', 'intermediate', 'advanced'],
    },
    {
      title: 'Lateral Raises Done Right',
      description: 'Isolate your side delts for broader shoulders',
      video_url: 'https://www.youtube.com/watch?v=3VcKaXpzqRo',
      thumbnail_url: 'https://img.youtube.com/vi/3VcKaXpzqRo/maxresdefault.jpg',
      tags: ['shoulders', 'dumbbell', 'isolation', 'hypertrophy'],
      skill_levels: ['beginner', 'intermediate'],
    },
    
    // ARMS EXERCISES
    {
      title: 'Bicep Curl Variations',
      description: 'Multiple curl variations for complete bicep development',
      video_url: 'https://www.youtube.com/watch?v=ykJmrZ5v0Oo',
      thumbnail_url: 'https://img.youtube.com/vi/ykJmrZ5v0Oo/maxresdefault.jpg',
      tags: ['biceps', 'arms', 'dumbbell', 'isolation'],
      skill_levels: ['beginner', 'intermediate'],
    },
    {
      title: 'Tricep Extension Guide',
      description: 'Build bigger arms with proper tricep training',
      video_url: 'https://www.youtube.com/watch?v=kYOXLpUJH50',
      thumbnail_url: 'https://img.youtube.com/vi/kYOXLpUJH50/maxresdefault.jpg',
      tags: ['triceps', 'arms', 'cable', 'isolation'],
      skill_levels: ['beginner', 'intermediate'],
    },
    
    // CORE EXERCISES
    {
      title: 'Ab Wheel Rollouts',
      description: 'Advanced core training for six-pack abs',
      video_url: 'https://www.youtube.com/watch?v=EXm0BYymHK4',
      thumbnail_url: 'https://img.youtube.com/vi/EXm0BYymHK4/maxresdefault.jpg',
      tags: ['core', 'abs', 'equipment', 'advanced'],
      skill_levels: ['intermediate', 'advanced'],
    },
  ];

  for (const video of videos) {
    const existing = await prisma.videos.findFirst({
      where: { title: video.title },
    });

    if (existing) {
      await prisma.videos.update({
        where: { id: existing.id },
        data: {
          ...video,
          uploaded_by: ptAdmin.id,
        },
      });
    } else {
      await prisma.videos.create({
        data: {
          ...video,
          uploaded_by: ptAdmin.id,
        },
      });
    }
  }

  console.log(`✅ Successfully seeded ${videos.length} PT videos!`);
  console.log('📂 Categories covered:');
  console.log('  - Chest (Bench Press, Flyes)');
  console.log('  - Back (Deadlifts, Pull-Ups)');
  console.log('  - Legs (Squats, Bulgarian Splits)');
  console.log('  - Shoulders (OHP, Lateral Raises)');
  console.log('  - Arms (Biceps, Triceps)');
  console.log('  - Core (Ab Wheel)');
}

async function main() {
  try {
    await seedVideos();
  } catch (error) {
    console.error('❌ Error seeding videos:', error);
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
