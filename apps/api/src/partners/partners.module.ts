import { Module } from '@nestjs/common';

import { KycVerifierService } from './kyc-verifier.service';
import { PartnersController } from './partners.controller';
import { PartnersService } from './partners.service';

@Module({
  controllers: [PartnersController],
  providers: [PartnersService, KycVerifierService],
  exports: [PartnersService, KycVerifierService],
})
export class PartnersModule {}
