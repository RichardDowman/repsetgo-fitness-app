import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function main() {
  console.log('\n=== Matching Exercises to Videos by Title ID ===\n');

  // Read CSV file
  const csvPath = '/home/ubuntu/Uploads/RepSetGo_Exercise_List_updated2.csv';
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const lines = csvContent.trim().split('\n').slice(1); // Skip header

  const mappings: { [key: string]: string } = {};
  lines.forEach(line => {
    const [name, videoId] = line.split(',');
    if (videoId && videoId.trim()) {
      mappings[name.trim()] = videoId.trim();
    }
  });

  // Get all exercises and videos
  const exercises = await prisma.exercise_library.findMany();
  const videos = await prisma.videos.findMany();

  console.log(`Total Exercises: ${exercises.length}`);
  console.log(`Total Videos: ${videos.length}`);
  console.log(`Total Mappings in CSV: ${Object.keys(mappings).length}\n`);

  // Show sample video titles to understand format
  console.log('Sample video titles:');
  videos.slice(0, 5).forEach(v => {
    const match = v.title.match(/^(\d+)/);
    console.log(`  - "${v.title}" -> ID prefix: ${match ? match[1] : 'none'}`);
  });
  console.log('');

  let successCount = 0;
  let notFoundExerciseCount = 0;
  let notFoundVideoCount = 0;

  // Process each mapping
  for (const [exerciseName, shortVideoId] of Object.entries(mappings)) {
    try {
      // Find exercise
      const exercise = exercises.find(e => e.name === exerciseName);
      if (!exercise) {
        console.log(`⚠ Exercise not found: ${exerciseName}`);
        notFoundExerciseCount++;
        continue;
      }

      // Find video by matching the numeric prefix in title with shortVideoId
      // Video titles are like: "00251201 Barbell Bench Press Chest Fix2"
      // CSV has: "2512" which matches the first 4 digits after leading zeros
      const video = videos.find(v => {
        const match = v.title.match(/^(\d+)/);
        if (match) {
          const titleId = match[1].replace(/^0+/, ''); // Remove leading zeros
          return titleId.startsWith(shortVideoId) || shortVideoId.startsWith(titleId.slice(0, 4));
        }
        return false;
      });

      if (!video) {
        console.log(`⚠ Video not found for "${exerciseName}" with ID ${shortVideoId}`);
        notFoundVideoCount++;
        continue;
      }

      // Update exercise with video_id
      await prisma.exercise_library.update({
        where: { id: exercise.id },
        data: { video_id: video.id },
      });

      console.log(`✓ ${exerciseName} → "${video.title}"`);
      successCount++;
    } catch (error) {
      console.error(`✗ Error matching ${exerciseName}:`, error);
    }
  }

  console.log('\n=== SUMMARY ===');
  console.log(`✓ Successfully matched: ${successCount}`);
  console.log(`⚠ Exercise not found: ${notFoundExerciseCount}`);
  console.log(`⚠ Video not found: ${notFoundVideoCount}`);
  console.log(`\nTotal exercises with videos: ${successCount}/${exercises.length}`);

  // List exercises without videos
  const exercisesWithoutVideos = await prisma.exercise_library.findMany({
    where: { video_id: null },
    select: { name: true, type: true },
    orderBy: { name: 'asc' },
  });

  if (exercisesWithoutVideos.length > 0) {
    console.log(`\n=== Exercises Still Without Videos (${exercisesWithoutVideos.length}) ===`);
    exercisesWithoutVideos.slice(0, 20).forEach(ex => {
      console.log(`- ${ex.name} (${ex.type})`);
    });
    if (exercisesWithoutVideos.length > 20) {
      console.log(`... and ${exercisesWithoutVideos.length - 20} more`);
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());