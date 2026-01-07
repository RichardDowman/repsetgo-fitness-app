import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { MulterModule } from '@nestjs/platform-express';
import { join } from 'path';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { WorkoutsModule } from './workouts/workouts.module';
import { ProgressModule } from './progress/progress.module';
import { VideosModule } from './videos/videos.module';
import { PtAdminModule } from './pt-admin/pt-admin.module';
import { AdminPanelModule } from './admin-panel/admin-panel.module';
import { AppPanelModule } from './app-panel/app-panel.module';
import { TemplatesModule } from './templates/templates.module';
import { RepsetgoWorkoutsModule } from './repsetgo-workouts/repsetgo-workouts.module';
// Phase 2A modules
import { PersonalRecordsModule } from './personal-records/personal-records.module';
// Phase 2B modules
import { BodyMeasurementsModule } from './body-measurements/body-measurements.module';
// Phase 2C modules
import { AchievementsModule } from './achievements/achievements.module';
import { WorkoutProgramsModule } from './workout-programs/workout-programs.module';
// Phase 3 - Gamification modules
import { GoalsModule } from './goals/goals.module';
import { FeedbackModule } from './feedback/feedback.module';
import { BadgesModule } from './badges/badges.module';
import { StreaksModule } from './streaks/streaks.module';
import { NutritionModule } from './nutrition/nutrition.module';
import { ExercisesModule } from './exercises/exercises.module';
import { SharingModule } from './sharing/sharing.module';
// Phase 4A - Subscriptions
import { SubscriptionsModule } from './subscriptions/subscriptions.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MulterModule.register({
      dest: './uploads',
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
      },
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    // Serve React Native web app at /app (with all its assets)
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public', 'app'),
      serveRoot: '/app',
      serveStaticOptions: {
        index: ['index.html'],
        redirect: false, // Changed to false to prevent redirect loops
      },
    }),
    PrismaModule,
    AuthModule,
    WorkoutsModule,
    ProgressModule,
    VideosModule,
    PtAdminModule,
    AdminPanelModule,
    AppPanelModule,
    TemplatesModule,
    RepsetgoWorkoutsModule,
    // Phase 2 modules
    PersonalRecordsModule,
    BodyMeasurementsModule,
    AchievementsModule,
    WorkoutProgramsModule,
    // Phase 3 - Gamification
    GoalsModule,
    FeedbackModule,
    BadgesModule,
    StreaksModule,
    NutritionModule,
    // Exercise Library
    ExercisesModule,
    SharingModule,
    // Phase 4A - Subscriptions
    SubscriptionsModule,
  ],
})
export class AppModule {}
