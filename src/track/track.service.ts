import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAssessmentResultDto } from './dto/create-assessment-result.dto';

@Injectable()
export class TrackService {
  constructor(private readonly prisma: PrismaService) {}

  saveResult(userId: string, dto: CreateAssessmentResultDto) {
    return this.prisma.assessmentResult.create({
      data: {
        userId,
        type: dto.type,
        score: dto.score,
        answers: dto.answers,
        date: new Date(dto.date),
      },
      select: {
        id: true,
        type: true,
        score: true,
        answers: true,
        date: true,
      },
    });
  }

  listResults(userId: string) {
    return this.prisma.assessmentResult.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      select: {
        id: true,
        type: true,
        score: true,
        answers: true,
        date: true,
      },
    });
  }

  async clearResults(userId: string) {
    const deleted = await this.prisma.assessmentResult.deleteMany({
      where: { userId },
    });

    return { deletedCount: deleted.count };
  }
}
