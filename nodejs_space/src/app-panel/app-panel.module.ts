import { Module } from '@nestjs/common';
import { AppPanelController } from './app-panel.controller';

@Module({
  controllers: [AppPanelController],
})
export class AppPanelModule {}
