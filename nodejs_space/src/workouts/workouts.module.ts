import { Module, forwardRef } from '@nestjs/common';
import { WorkoutsController } from './workouts.controller';
import { WorkoutsService } from './workouts.service';
import { PrismaModule } from '../prisma/prisma.module';
import { PersonalRecordsModule } from '../personal-records/personal-records.module';
import { AchievementsModule } from '../achievements/achievements.module';
import { BadgesModule } from '../badges/badges.module';

@Module({
  imports: [
    PrismaModule,
    forwardRef(() => PersonalRecordsModule),
    forwardRef(() => AchievementsModule),
    forwardRef(() => BadgesModule),
  ],
  controllers: [WorkoutsController],
  providers: [WorkoutsService],
})
export class WorkoutsModule {}
