import { Module, forwardRef } from '@nestjs/common';
import { WorkoutsController } from './workouts.controller';
import { WorkoutsService } from './workouts.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PersonalRecordsModule } from '../personal-records/personal-records.module';
import { AchievementsModule } from '../achievements/achievements.module';
import { BadgesModule } from '../badges/badges.module';
import { GoalsModule } from '../goals/goals.module';

@Module({
  imports: [
    PrismaModule,
    forwardRef(() => PersonalRecordsModule),
    forwardRef(() => AchievementsModule),
    forwardRef(() => BadgesModule),
    forwardRef(() => GoalsModule),
  ],
  controllers: [WorkoutsController],
  providers: [WorkoutsService],
  exports: [WorkoutsService],
})
export class WorkoutsModule {}
