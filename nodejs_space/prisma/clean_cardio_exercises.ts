import { PrismaClient, ExerciseType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Cleaning up duplicate cardio exercises...');

  // 1. Delete duplicate treadmill variations
  const treadmillDuplicates = await prisma.exercise_library.deleteMany({
    where: {
      name: {
        in: [
          'Treadmill Walking',
          'Treadmill Incline Walk',
          'Treadmill Sprint Intervals',
        ],
      },
    },
  });
  console.log(`✅ Deleted ${treadmillDuplicates.count} duplicate treadmill exercises`);

  // 2. Rename "Treadmill Running" to just "Treadmill"
  const treadmill = await prisma.exercise_library.updateMany({
    where: { name: 'Treadmill Running' },
    data: { name: 'Treadmill' },
  });
  console.log(`✅ Renamed "Treadmill Running" to "Treadmill"`);

  // 3. Delete interval variations (handled by splits now)
  const intervalDuplicates = await prisma.exercise_library.deleteMany({
    where: {
      name: {
        in: [
          'Rowing Intervals',
          'Bike Intervals',
        ],
      },
    },
  });
  console.log(`✅ Deleted ${intervalDuplicates.count} interval exercise duplicates`);

  // 4. Rename "Stationary Bike" to "Spin Bike" (more common term)
  const spinBike = await prisma.exercise_library.updateMany({
    where: { name: 'Stationary Bike' },
    data: { name: 'Spin Bike' },
  });
  console.log(`✅ Renamed "Stationary Bike" to "Spin Bike"`);

  console.log('\n📊 Updated exercise library summary:');
  const cardioCount = await prisma.exercise_library.count({
    where: { type: ExerciseType.CARDIO },
  });
  console.log(`Total CARDIO exercises: ${cardioCount}`);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
