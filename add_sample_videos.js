const { PrismaClient } = require('./nodejs_space/node_modules/.prisma/client');
const prisma = new PrismaClient();

// Sample exercise videos from popular fitness channels
const sampleVideos = [
  {
    exerciseName: 'Barbell Squat',
    videoUrl: 'https://www.youtube.com/watch?v=ultWZbUMPL8',
    title: 'How To: Barbell Squat',
    description: 'Proper form for barbell back squat'
  },
  {
    exerciseName: 'Barbell Bench Press',
    videoUrl: 'https://www.youtube.com/watch?v=rT7DgCr-3pg',
    title: 'How To: Barbell Bench Press',
    description: 'Proper form for barbell bench press'
  },
  {
    exerciseName: 'Deadlift',
    videoUrl: 'https://www.youtube.com/watch?v=op9kVnSso6Q',
    title: 'How To: Barbell Deadlift',
    description: 'Proper form for conventional deadlift'
  },
  {
    exerciseName: 'Barbell Row',
    videoUrl: 'https://www.youtube.com/watch?v=FWJR5Ve8bnQ',
    title: 'How To: Barbell Row',
    description: 'Proper form for bent over barbell row'
  },
  {
    exerciseName: 'Overhead Press',
    videoUrl: 'https://www.youtube.com/watch?v=2yjwXTZQDDI',
    title: 'How To: Overhead Press',
    description: 'Proper form for standing overhead press'
  },
  {
    exerciseName: 'Pull Ups',
    videoUrl: 'https://www.youtube.com/watch?v=eGo4IYlbE5g',
    title: 'How To: Pull Ups',
    description: 'Proper form for pull ups'
  },
  {
    exerciseName: 'Dumbbell Bench Press',
    videoUrl: 'https://www.youtube.com/watch?v=VmB1G1K7v94',
    title: 'How To: Dumbbell Bench Press',
    description: 'Proper form for dumbbell bench press'
  },
  {
    exerciseName: 'Lat Pulldown',
    videoUrl: 'https://www.youtube.com/watch?v=CAwf7n6Luuc',
    title: 'How To: Lat Pulldown',
    description: 'Proper form for lat pulldown'
  },
  {
    exerciseName: 'Leg Press',
    videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ',
    title: 'How To: Leg Press',
    description: 'Proper form for leg press'
  },
  {
    exerciseName: 'Romanian Deadlift',
    videoUrl: 'https://www.youtube.com/watch?v=2SHsk9AzdjA',
    title: 'How To: Romanian Deadlift',
    description: 'Proper form for Romanian deadlift'
  }
];

async function addSampleVideos() {
  console.log('=== ADDING SAMPLE EXERCISE VIDEOS ===\n');
  
  let added = 0;
  let skipped = 0;
  
  for (const sample of sampleVideos) {
    try {
      // Find the exercise
      const exercise = await prisma.exercise_library.findFirst({
        where: { name: sample.exerciseName }
      });
      
      if (!exercise) {
        console.log(`⚠️  Exercise not found: ${sample.exerciseName}`);
        skipped++;
        continue;
      }
      
      // Create video entry
      const video = await prisma.videos.create({
        data: {
          title: sample.title,
          description: sample.description,
          video_url: sample.videoUrl,
          thumbnail_url: `https://i.ytimg.com/vi/Sp3dFF-Bts0/mqdefault.jpg`,
          tags: ['form', 'technique', 'tutorial'],
          skill_levels: ['beginner', 'intermediate', 'advanced']
        }
      });
      
      // Link video to exercise
      await prisma.exercise_library.update({
        where: { id: exercise.id },
        data: { video_id: video.id }
      });
      
      console.log(`✅ ${sample.exerciseName} → Video added`);
      added++;
      
    } catch (error) {
      console.error(`❌ Error adding video for ${sample.exerciseName}:`, error.message);
      skipped++;
    }
  }
  
  console.log(`\n=== SUMMARY ===`);
  console.log(`✅ Added: ${added} videos`);
  console.log(`⚠️  Skipped: ${skipped}`);
  
  // Verify
  const exercisesWithVideos = await prisma.exercise_library.count({
    where: { video_id: { not: null } }
  });
  
  console.log(`\n📊 Total exercises with videos: ${exercisesWithVideos}`);
  
  await prisma.$disconnect();
}

addSampleVideos().catch(console.error);
