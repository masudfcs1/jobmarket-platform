import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AttemptStatus, PaymentStatus, QuestionStatus, SubscriptionStatus } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PermissionName } from '../../common/enums/permission.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { PrismaService } from '../../database/prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicLandingStats() {
    const [totalQuestions, totalExams, totalStudents, totalArchivePapers, totalCategories] =
      await Promise.all([
        this.prisma.question.count({ where: { deletedAt: null } }),
        this.prisma.exam.count({ where: { isPublished: true } }),
        this.prisma.user.count({ where: { deletedAt: null } }),
        this.prisma.archivePaper.count({ where: { isPublished: true } }),
        this.prisma.category.count({ where: { isActive: true } }),
      ]);
    return { totalQuestions, totalExams, totalStudents, totalArchivePapers, totalCategories };
  }

  async getStudentDashboard(userId: string) {
    const [attempts, practiceAttempts, goal, bookmarksCount, upcomingExams, liveExams, user] =
      await Promise.all([
        this.prisma.examAttempt.findMany({
          where: { userId },
          orderBy: { startedAt: 'desc' },
          include: { exam: { select: { titleEn: true, titleBn: true, examGroup: true, examType: true } } },
        }),
        this.prisma.practiceAttempt.findMany({
          where: { userId },
          include: {
            question: {
              select: {
                category: { select: { nameEn: true, nameBn: true, slug: true } },
                topic: { select: { nameEn: true, nameBn: true, slug: true } },
              },
            },
          },
        }),
        this.prisma.dailyGoal.findUnique({ where: { userId } }),
        this.prisma.bookmark.count({ where: { userId } }),
        this.prisma.exam.findMany({
          where: { isPublished: true, status: 'SCHEDULED' },
          orderBy: { startAt: 'asc' },
          take: 5,
        }),
        this.prisma.exam.findMany({
          where: { isPublished: true, status: 'LIVE' },
          orderBy: { startAt: 'desc' },
          take: 5,
        }),
        this.prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            name: true,
            email: true,
            studentCode: true,
            profile: { select: { avatarUrl: true, targetExam: true, district: true, institution: true } },
            subscriptions: {
              where: { status: SubscriptionStatus.ACTIVE, expiresAt: { gte: new Date() } },
              include: { plan: true },
              take: 1,
            },
          },
        }),
      ]);

    const finished = attempts.filter((a) => a.status !== AttemptStatus.IN_PROGRESS);
    const avgAccuracy =
      finished.length > 0
        ? Number((finished.reduce((s, a) => s + a.accuracy, 0) / finished.length).toFixed(1))
        : practiceAttempts.length > 0
          ? Number(((practiceAttempts.filter((p) => p.isCorrect).length / practiceAttempts.length) * 100).toFixed(1))
          : 0;
    const bestRank = finished.filter((a) => a.rank).length > 0 ? Math.min(...finished.filter((a) => a.rank).map((a) => a.rank!)) : null;

    const categoryMap = new Map<string, { name: string; total: number; correct: number }>();
    for (const p of practiceAttempts) {
      const key = p.question.category.nameEn;
      const entry = categoryMap.get(key) ?? { name: key, total: 0, correct: 0 };
      entry.total += 1;
      if (p.isCorrect) entry.correct += 1;
      categoryMap.set(key, entry);
    }

    const subjectPerformance = Array.from(categoryMap.values()).map((c) => ({
      subject: c.name,
      total: c.total,
      correct: c.correct,
      accuracy: c.total > 0 ? Number(((c.correct / c.total) * 100).toFixed(1)) : 0,
    }));

    return {
      user,
      overview: {
        totalQuestionsPracticed: practiceAttempts.length + finished.reduce((s, a) => s + a.answeredCount, 0),
        totalExamsAttended: finished.length,
        averageAccuracy: avgAccuracy,
        currentStreak: goal?.currentStreak ?? 0,
        longestStreak: goal?.longestStreak ?? 0,
        dailyTargetQuestions: goal?.targetQuestions ?? 50,
        bookmarksCount,
        overallRank: bestRank ?? 1,
      },
      liveExams,
      upcomingExams,
      recentAttempts: finished.slice(0, 6),
      performanceTrend: finished.slice(0, 8).reverse().map((a) => ({
        exam: a.exam.titleEn.slice(0, 18),
        marks: a.obtainedMarks,
        accuracy: a.accuracy,
      })),
      subjectPerformance,
      weakTopics: subjectPerformance.filter((s) => s.accuracy < 60),
      strongTopics: subjectPerformance.filter((s) => s.accuracy >= 75),
    };
  }

  async getAdminOverview() {
    const [
      totalUsers,
      activeUsers,
      totalQuestions,
      verifiedQuestions,
      pendingQuestions,
      totalExams,
      liveParticipants,
      completedAttempts,
      archivePapers,
      openReports,
      activeSubscriptions,
      revenueAgg,
      recentUsers,
      recentPayments,
      recentAudits,
      questionsByCategory,
    ] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: null, isActive: true } }),
      this.prisma.question.count({ where: { deletedAt: null } }),
      this.prisma.question.count({ where: { deletedAt: null, status: QuestionStatus.VERIFIED } }),
      this.prisma.question.count({ where: { deletedAt: null, status: QuestionStatus.PENDING_REVIEW } }),
      this.prisma.exam.count(),
      this.prisma.examAttempt.count({ where: { status: AttemptStatus.IN_PROGRESS } }),
      this.prisma.examAttempt.count({ where: { status: { in: [AttemptStatus.SUBMITTED, AttemptStatus.AUTO_SUBMITTED] } } }),
      this.prisma.archivePaper.count(),
      this.prisma.questionReport.count({ where: { status: 'OPEN' } }),
      this.prisma.userSubscription.count({ where: { status: SubscriptionStatus.ACTIVE } }),
      this.prisma.paymentTransaction.aggregate({
        where: { status: PaymentStatus.PAID },
        _sum: { netAmountBdt: true },
        _count: true,
      }),
      this.prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          name: true,
          email: true,
          studentCode: true,
          isActive: true,
          createdAt: true,
          userRoles: { include: { role: { select: { name: true } } } },
        },
      }),
      this.prisma.paymentTransaction.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: { user: { select: { name: true, email: true } }, plan: { select: { nameEn: true } } },
      }),
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { actor: { select: { name: true, email: true } } },
      }),
      this.prisma.category.findMany({
        orderBy: { orderIndex: 'asc' },
        select: { nameEn: true, color: true, _count: { select: { questions: true } } },
      }),
    ]);

    return {
      kpis: {
        totalUsers,
        activeUsers,
        totalQuestions,
        verifiedQuestions,
        pendingQuestions,
        totalExams,
        liveParticipants,
        completedAttempts,
        archivePapers,
        openReports,
        activeSubscriptions,
        totalRevenueBdt: revenueAgg._sum.netAmountBdt ?? 0,
        paidTransactions: revenueAgg._count,
      },
      questionsByCategory: questionsByCategory.map((c) => ({
        name: c.nameEn,
        count: c._count.questions,
        color: c.color ?? '#0d9488',
      })),
      recentUsers: recentUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        studentCode: u.studentCode,
        isActive: u.isActive,
        createdAt: u.createdAt,
        roles: u.userRoles.map((ur) => ur.role.name),
      })),
      recentPayments,
      recentAudits,
    };
  }
}

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}

  @Public()
  @Get('public-stats')
  @ResponseMessage('Public platform statistics retrieved')
  publicStats() {
    return this.service.getPublicLandingStats();
  }

  @ApiBearerAuth('JWT-auth')
  @Get('me')
  @ResponseMessage('Student dashboard analytics retrieved')
  me(@CurrentUser() user: AuthenticatedUser) {
    return this.service.getStudentDashboard(user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.ANALYTICS_READ)
  @Get('admin')
  @ResponseMessage('Admin dashboard overview retrieved')
  adminOverview() {
    return this.service.getAdminOverview();
  }
}

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
