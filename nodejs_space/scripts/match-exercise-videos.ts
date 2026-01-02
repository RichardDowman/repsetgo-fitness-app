import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('\n=== Matching Exercises to Videos ===\n');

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

  let successCount = 0;
  let notFoundCount = 0;
  let errorCount = 0;

  // Process each mapping
  for (const [exerciseName, videoId] of Object.entries(mappings)) {
    try {
      // Find exercise
      const exercise = exercises.find(e => e.name === exerciseName);
      if (!exercise) {
        console.log(`⚠ Exercise not found: ${exerciseName}`);
        notFoundCount++;
        continue;
      }

      // Find video
      const video = videos.find(v => v.id === videoId);
      if (!video) {
        console.log(`⚠ Video not found for ${exerciseName}: ${videoId}`);
        errorCount++;
        continue;
      }

      // Update exercise with video_id
      await prisma.exercise_library.update({
        where: { id: exercise.id },
        data: { video_id: videoId },
      });

      console.log(`✓ Matched: ${exerciseName} → "${video.title}"`);
      successCount++;
    } catch (error) {
      console.error(`✗ Error matching ${exerciseName}:`, error);
      errorCount++;
    }
  }

  console.log('\n=== SUMMARY ===');
  console.log(`✓ Successfully matched: ${successCount}`);
  console.log(`⚠ Exercise not found: ${notFoundCount}`);
  console.log(`✗ Errors: ${errorCount}`);
  console.log(`\nTotal exercises with videos: ${successCount}/${exercises.length}`);

  // List exercises without videos
  const exercisesWithoutVideos = await prisma.exercise_library.findMany({
    where: { video_id: null },
    select: { name: true, type: true },
  });

  if (exercisesWithoutVideos.length > 0) {
    console.log('\n=== Exercises Still Without Videos ===');
    exercisesWithoutVideos.forEach(ex => {
      console.log(`- ${ex.name} (${ex.type})`);
    });
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());