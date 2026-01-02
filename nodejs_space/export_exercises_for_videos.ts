import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function exportExercises() {
  try {
    console.log('Fetching all exercises from database...');
    
    const exercises = await prisma.exercise_library.findMany({
      select: {
        id: true,
        name: true,
        type: true,
        muscle_group: true,
      },
      orderBy: { name: 'asc' },
    });

    console.log(`Found ${exercises.length} exercises\n`);

    // Create CSV content
    let csvContent = 'Exercise ID,Exercise Name,Type,Muscle Group,Video ID (Fill This)\n';
    
    exercises.forEach(exercise => {
      csvContent += `${exercise.id},"${exercise.name}",${exercise.type},${exercise.muscle_group || 'N/A'},\n`;
    });

    // Write to file
    const outputPath = path.join(__dirname, '..', 'exercise_video_mapping.csv');
    fs.writeFileSync(outputPath, csvContent);

    console.log('✅ CSV file created successfully!');
    console.log(`📁 Location: ${outputPath}\n`);
    console.log('Instructions:');
    console.log('1. Fill in the "Video ID (Fill This)" column with the video IDs you get from bulk upload');
    console.log('2. Use the mapping endpoint to link exercises to videos');
    console.log('\nExample mapping payload:');
    console.log('POST /videos/map-exercises');
    console.log(JSON.stringify({
      mappings: [
        { exercise_id: 'exercise-uuid-here', video_id: 'video-uuid-here' },
        { exercise_id: 'another-exercise-uuid', video_id: 'another-video-uuid' }
      ]
    }, null, 2));
    
  } catch (error) {
    console.error('❌ Error exporting exercises:', error);
  } finally {
    await prisma.$disconnect();
  }
}

exportExercises();
