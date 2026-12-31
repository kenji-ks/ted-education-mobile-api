import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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

  async getResult(userId: string, id: string) {
    const result =
      await this.prisma.assessmentResult.findFirst({
      where: { id, userId },
      select: {
        id: true,
        type: true,
        score: true,
        answers: true,
        date: true,
      },
    });

    if (!result) {
      throw new NotFoundException(
        'Assessment result not found.',
      );
    }

    return result;
  }

  async deleteResult(userId: string, id: string) {
    const deleted = await this.prisma.assessmentResult.deleteMany({
      where: { id, userId },
    });

    return { deletedCount: deleted.count };
  }

  async clearResults(
    userId: string,
    type?: 'cas' | 'symptom',
  ) {
    const deleted = await this.prisma.assessmentResult.deleteMany({
      where: {
        userId,
        ...(type ? { type } : {}),
      },
    });

    return { deletedCount: deleted.count };
  }
}
