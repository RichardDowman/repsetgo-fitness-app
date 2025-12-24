import { Module } from '@nestjs/common';
import { RepsetgoWorkoutsController } from './repsetgo-workouts.controller';
import { RepsetgoWorkoutsService } from './repsetgo-workouts.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [RepsetgoWorkoutsController],
  providers: [RepsetgoWorkoutsService],
  exports: [RepsetgoWorkoutsService],
})
export class RepsetgoWorkoutsModule {}
