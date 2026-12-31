import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAssessmentResultDto } from './dto/create-assessment-result.dto';
import { TrackService } from './track.service';

describe('TrackService', () => {
  const userId = 'cdb2899d-4c36-4f4a-aebb-37722c1b19fa';
  const prisma = {
    assessmentResult: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      deleteMany: vi.fn(),
    },
  };
  let service: TrackService;

  beforeEach(() => {
    vi.resetAllMocks();
    service = new TrackService(prisma as unknown as PrismaService);
  });

  it('saves results against the authenticated account', async () => {
    const dto: CreateAssessmentResultDto = {
      type: 'cas',
      score: 2,
      answers: [
        {
          component: 'Pain',
          question: 'Pain?',
          answer: 'Yes',
          points: 1,
        },
      ],
      date: '2026-12-01T12:00:00.000Z',
    };
    prisma.assessmentResult.create.mockResolvedValue({ id: 'result-id' });

    await service.saveResult(userId, dto);

    expect(prisma.assessmentResult.create).toHaveBeenCalledWith({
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
  });

  it('lists only the account results, newest first', async () => {
    prisma.assessmentResult.findMany.mockResolvedValue([]);

    await service.listResults(userId);

    expect(prisma.assessmentResult.findMany).toHaveBeenCalledWith({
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
  });

  it('gets only the requested account result', async () => {
    prisma.assessmentResult.findFirst.mockResolvedValue({
      id: 'result-id',
    });

    await service.getResult(userId, 'result-id');

    expect(prisma.assessmentResult.findFirst).toHaveBeenCalledWith({
      where: { id: 'result-id', userId },
      select: {
        id: true,
        type: true,
        score: true,
        answers: true,
        date: true,
      },
    });
  });

  it('does not expose results owned by another account', async () => {
    prisma.assessmentResult.findFirst.mockResolvedValue(null);

    await expect(
      service.getResult(userId, 'foreign-result-id'),
    ).rejects.toThrow('Assessment result not found.');
    expect(prisma.assessmentResult.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          id: 'foreign-result-id',
          userId,
        },
      }),
    );
  });

  it('deletes only the requested account result', async () => {
    prisma.assessmentResult.deleteMany.mockResolvedValue({
      count: 1,
    });

    await expect(
      service.deleteResult(userId, 'result-id'),
    ).resolves.toEqual({ deletedCount: 1 });
    expect(prisma.assessmentResult.deleteMany).toHaveBeenCalledWith({
      where: { id: 'result-id', userId },
    });
  });

  it('clears only the account results', async () => {
    prisma.assessmentResult.deleteMany.mockResolvedValue({ count: 2 });

    await expect(service.clearResults(userId)).resolves.toEqual({
      deletedCount: 2,
    });
    expect(prisma.assessmentResult.deleteMany).toHaveBeenCalledWith({
      where: { userId },
    });
  });

  it('clears only the selected account assessment type', async () => {
    prisma.assessmentResult.deleteMany.mockResolvedValue({
      count: 2,
    });

    await service.clearResults(userId, 'cas');

    expect(prisma.assessmentResult.deleteMany).toHaveBeenCalledWith({
      where: { userId, type: 'cas' },
    });
  });
});
