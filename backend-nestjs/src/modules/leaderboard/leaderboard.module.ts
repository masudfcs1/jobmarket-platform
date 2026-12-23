import { Controller, Get, Injectable, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AttemptStatus, ExamCategoryGroup } from '@prisma/client';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PrismaService } from '../../database/prisma/prisma.service';

@Injectable()
export class LeaderboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getLeaderboard(params: { period?: string; examGroup?: ExamCategoryGroup; examId?: string; limit?: number }) {
    const now = Date.now();
    let since: Date | undefined;
    if (params.period === 'daily') since = new Date(now - 24 * 60 * 60 * 1000);
    else if (params.period === 'weekly') since = new Date(now - 7 * 24 * 60 * 60 * 1000);
    else if (params.period === 'monthly') since = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const attempts = await this.prisma.examAttempt.findMany({
      where: {
        status: { in: [AttemptStatus.SUBMITTED, AttemptStatus.AUTO_SUBMITTED] },
        ...(since ? { submittedAt: { gte: since } } : {}),
        ...(params.examId ? { examId: params.examId } : {}),
        ...(params.examGroup ? { exam: { examGroup: params.examGroup } } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            studentCode: true,
            profile: { select: { avatarUrl: true, targetExam: true, district: true } },
          },
        },
      },
    });

    const grouped = new Map<
      string,
      {
        userId: string;
        name: string;
        studentCode: string | null;
        avatarUrl: string | null;
        targetExam: string | null;
        totalScore: number;
        totalCorrect: number;
        totalAnswered: number;
        examsAttended: number;
        totalTimeSeconds: number;
      }
    >();

    for (const a of attempts) {
      const existing = grouped.get(a.userId) ?? {
        userId: a.user.id,
        name: a.user.name,
        studentCode: a.user.studentCode,
        avatarUrl: a.user.profile?.avatarUrl ?? null,
        targetExam: a.user.profile?.targetExam ?? null,
        totalScore: 0,
        totalCorrect: 0,
        totalAnswered: 0,
        examsAttended: 0,
        totalTimeSeconds: 0,
      };
      existing.totalScore += a.obtainedMarks;
      existing.totalCorrect += a.correctCount;
      existing.totalAnswered += a.answeredCount;
      existing.examsAttended += 1;
      existing.totalTimeSeconds += a.timeSpentSeconds;
      grouped.set(a.userId, existing);
    }

    const ranked = Array.from(grouped.values())
      .map((entry) => {
        const accuracy = entry.totalAnswered > 0 ? Number(((entry.totalCorrect / entry.totalAnswered) * 100).toFixed(1)) : 0;
        const badges: string[] = [];
        if (accuracy >= 90) badges.push('Sharpshooter');
        if (entry.examsAttended >= 1) badges.push('Live Contender');
        if (entry.totalScore >= 15) badges.push('Top Scorer');
        return {
          ...entry,
          totalScore: Number(entry.totalScore.toFixed(2)),
          accuracy,
          avgTimeSeconds: entry.examsAttended > 0 ? Math.round(entry.totalTimeSeconds / entry.examsAttended) : 0,
          badges,
        };
      })
      .sort((a, b) => {
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
        if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
        return a.avgTimeSeconds - b.avgTimeSeconds;
      })
      .slice(0, params.limit ?? 50)
      .map((item, idx) => ({ rank: idx + 1, ...item }));

    return ranked;
  }
}

@ApiTags('Leaderboard')
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly service: LeaderboardService) {}

  @Public()
  @Get()
  @ResponseMessage('Leaderboard retrieved successfully')
  get(
    @Query('period') period?: string,
    @Query('examGroup') examGroup?: ExamCategoryGroup,
    @Query('examId') examId?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.getLeaderboard({
      period,
      examGroup,
      examId,
      limit: limit ? Math.min(100, Number(limit)) : 50,
    });
  }
}

@Module({
  controllers: [LeaderboardController],
  providers: [LeaderboardService],
})
export class LeaderboardModule {}
