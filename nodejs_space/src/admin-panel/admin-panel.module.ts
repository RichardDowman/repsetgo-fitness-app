import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'admin-panel', 'public'),
      serveRoot: '/admin',
      exclude: ['/api/(.*)', '/auth/(.*)', '/workouts/(.*)', '/templates/(.*)', '/repsetgo-workouts/(.*)', '/personal-records/(.*)', '/body-measurements/(.*)', '/achievements/(.*)', '/workout-programs/(.*)', '/progress/(.*)', '/pt-admin/(.*)', '/videos/(.*)'],
    }),
  ],
})
export class AdminPanelModule {}
