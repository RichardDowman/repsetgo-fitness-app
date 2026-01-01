import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';

const prisma = new PrismaClient();

async function main() {
  const exercises = await prisma.exercise_library.findMany({
    orderBy: [
      { type: 'asc' },
      { name: 'asc' },
    ],
  });

  // Create CSV format (Excel compatible)
  const headers = 'Type,Name,Category,Muscle Group,Video URL';
  const rows = exercises.map(ex => {
    return `${ex.type},"${ex.name}",${ex.category},${ex.muscle_group || ''},`;
  });

  const csv = [headers, ...rows].join('\n');
  
  const outputPath = '/home/ubuntu/repsetgo_app/RepSetGo_Exercise_List.csv';
  fs.writeFileSync(outputPath, csv);
  
  console.log(`✅ Exported ${exercises.length} exercises to ${outputPath}`);
  console.log('\nBreakdown:');
  
  const byType: Record<string, number> = {};
  exercises.forEach(ex => {
    byType[ex.type] = (byType[ex.type] || 0) + 1;
  });
  
  Object.entries(byType).forEach(([type, count]) => {
    console.log(`  ${type}: ${count} exercises`);
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
