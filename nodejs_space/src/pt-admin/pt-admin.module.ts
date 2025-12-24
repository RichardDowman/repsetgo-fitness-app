import { Module } from '@nestjs/common';
import { PtAdminController } from './pt-admin.controller';
import { PtAdminService } from './pt-admin.service';

@Module({
  controllers: [PtAdminController],
  providers: [PtAdminService],
})
export class PtAdminModule {}
