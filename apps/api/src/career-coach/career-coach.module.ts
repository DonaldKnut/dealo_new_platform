import { Module } from '@nestjs/common';

import { AiModule } from '../ai/ai.module';
import { CareerCoachController } from './career-coach.controller';
import { CareerCoachService } from './career-coach.service';

@Module({
  imports: [AiModule],
  controllers: [CareerCoachController],
  providers: [CareerCoachService],
})
export class CareerCoachModule {}
