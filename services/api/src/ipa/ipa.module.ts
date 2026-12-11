import { Module } from '@nestjs/common';
import { IpaController } from './ipa.controller';
import { IpaService } from './ipa.service';

@Module({
  controllers: [IpaController],
  providers: [IpaService],
})
export class IpaModule {}
