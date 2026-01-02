import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { VideosController } from './videos.controller';
import { VideosService } from './videos.service';
import { PTAdminGuard } from '../auth/guards/pt-admin.guard';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'repspt-secret-key-change-in-production',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [VideosController],
  providers: [VideosService, PTAdminGuard],
})
export class VideosModule {}
