const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedPrograms() {
  // Check existing programs
  const existing = await prisma.workout_programs.findMany();
  console.log(`Found ${existing.length} existing programs`);
  
  const programs = [
    {
      name: "12-Week Beginner Strength Program",
      description: "Perfect for those new to strength training. Build a solid foundation with progressive overload principles.",
      difficulty: "beginner",
      duration_weeks: 12,
      workouts_per_week: 3,
      goal: "Build foundational strength and learn proper form",
    },
    {
      name: "8-Week Muscle Building Program",
      description: "Hypertrophy-focused program designed to maximize muscle growth through strategic volume and intensity.",
      difficulty: "intermediate",
      duration_weeks: 8,
      workouts_per_week: 4,
      goal: "Maximize muscle hypertrophy and size gains",
    },
    {
      name: "6-Week Fat Loss HIIT Program",
      description: "High-intensity interval training combined with strength work to maximize fat burning while preserving muscle.",
      difficulty: "intermediate",
      duration_weeks: 6,
      workouts_per_week: 5,
      goal: "Lose fat while maintaining lean muscle mass",
    },
    {
      name: "10-Week Advanced Powerlifting",
      description: "Elite strength program focused on the big three: squat, bench press, and deadlift. For experienced lifters only.",
      difficulty: "advanced",
      duration_weeks: 10,
      workouts_per_week: 4,
      goal: "Increase maximal strength in competition lifts",
    },
    {
      name: "4-Week Athletic Performance",
      description: "Sport-specific training to improve power, speed, agility, and overall athletic performance.",
      difficulty: "intermediate",
      duration_weeks: 4,
      workouts_per_week: 4,
      goal: "Enhance athletic performance and explosiveness",
    },
  ];

  for (const program of programs) {
    const exists = existing.find(p => p.name === program.name);
    if (!exists) {
      await prisma.workout_programs.create({ data: program });
      console.log(`✅ Created: ${program.name}`);
    } else {
      console.log(`⏭️  Already exists: ${program.name}`);
    }
  }
  
  const final = await prisma.workout_programs.findMany();
  console.log(`\n✅ Total programs now: ${final.length}`);
}

seedPrograms()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
