import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { TrackController } from './track.controller';
import { TrackService } from './track.service';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [TrackController],
  providers: [TrackService],
})
export class TrackModule {}
