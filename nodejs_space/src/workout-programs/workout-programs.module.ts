import { Module } from '@nestjs/common';
import { WorkoutProgramsController } from './workout-programs.controller';
import { WorkoutProgramsService } from './workout-programs.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [WorkoutProgramsController],
  providers: [WorkoutProgramsService],
})
export class WorkoutProgramsModule {}
