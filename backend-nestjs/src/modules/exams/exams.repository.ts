import { Injectable } from '@nestjs/common';
import {
  AttemptStatus,
  AttendanceStatus,
  ExamCategoryGroup,
  ExamStatus,
  ExamType,
  NotificationType,
  Prisma,
} from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateCustomMockDto, CreateExamDto, SaveExamAnswerDto } from './dto/exam.dto';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

@Injectable()
export class ExamsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(params: { status?: ExamStatus; examType?: ExamType; examGroup?: ExamCategoryGroup; search?: string; includeDrafts?: boolean }) {
    return this.prisma.exam.findMany({
      where: {
        ...(params.includeDrafts ? {} : { isPublished: true }),
        ...(params.status ? { status: params.status } : {}),
        ...(params.examType ? { examType: params.examType } : {}),
        ...(params.examGroup ? { examGroup: params.examGroup } : {}),
        ...(params.search
          ? {
              OR: [
                { titleEn: { contains: params.search, mode: 'insensitive' } },
                { titleBn: { contains: params.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ status: 'asc' }, { startAt: 'desc' }, { createdAt: 'desc' }],
      include: {
        category: { select: { slug: true, nameEn: true, nameBn: true, color: true } },
        _count: { select: { questions: true, attempts: true } },
      },
    });
  }

  findByIdOrSlug(idOrSlug: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    return this.prisma.exam.findFirst({
      where: isUuid ? { id: idOrSlug } : { slug: idOrSlug },
      include: {
        category: { select: { slug: true, nameEn: true, nameBn: true, color: true } },
        _count: { select: { questions: true, attempts: true } },
      },
    });
  }

  async createExam(dto: CreateExamDto, creatorId: string) {
    const qIds = dto.questionIds ?? [];
    return this.prisma.runInTransaction(async (tx) => {
      const exam = await tx.exam.create({
        data: {
          slug: dto.slug,
          titleEn: dto.titleEn,
          titleBn: dto.titleBn,
          description: dto.description,
          instructions: dto.instructions,
          examType: dto.examType ?? ExamType.DAILY_LIVE,
          examGroup: dto.examGroup ?? ExamCategoryGroup.BCS,
          status: dto.status ?? ExamStatus.SCHEDULED,
          categoryId: dto.categoryId,
          startAt: dto.startAt ? new Date(dto.startAt) : undefined,
          endAt: dto.endAt ? new Date(dto.endAt) : undefined,
          durationMinutes: dto.durationMinutes ?? 60,
          totalMarks: qIds.length,
          passMarks: dto.passMarks ?? Math.round(qIds.length * 0.4),
          negativeMarkPerWrong: dto.negativeMarkPerWrong ?? 0.25,
          maxParticipants: dto.maxParticipants,
          randomizeQuestions: dto.randomizeQuestions ?? true,
          randomizeOptions: dto.randomizeOptions ?? true,
          isPublished: dto.isPublished ?? false,
          isPremium: dto.isPremium ?? false,
          createdById: creatorId,
        },
      });
      if (qIds.length > 0) {
        await tx.examQuestion.createMany({
          data: qIds.map((qid, idx) => ({ examId: exam.id, questionId: qid, orderIndex: idx, marks: 1 })),
          skipDuplicates: true,
        });
      }
      return exam;
    });
  }

  updatePublish(id: string, isPublished: boolean, status?: ExamStatus) {
    return this.prisma.exam.update({
      where: { id },
      data: { isPublished, ...(status ? { status } : {}) },
    });
  }

  deleteExam(id: string) {
    return this.prisma.exam.delete({ where: { id } });
  }

  async createCustomMock(dto: CreateCustomMockDto, userId: string) {
    const questions = await this.prisma.question.findMany({
      where: {
        deletedAt: null,
        ...(dto.categorySlug ? { category: { slug: dto.categorySlug } } : {}),
        ...(dto.topicSlug ? { topic: { slug: dto.topicSlug } } : {}),
        ...(dto.difficulty ? { difficulty: dto.difficulty } : {}),
        ...(dto.examGroup ? { examGroup: dto.examGroup } : {}),
      },
      take: Math.min(dto.questionCount, 200),
      select: { id: true },
    });

    const selected = shuffle(questions).slice(0, dto.questionCount);
    const slug = `custom-mock-${Date.now()}-${randomUUID().slice(0, 6)}`;

    return this.prisma.runInTransaction(async (tx) => {
      const exam = await tx.exam.create({
        data: {
          slug,
          titleEn: dto.title ?? `Custom Mock Test (${selected.length} Qs)`,
          titleBn: dto.title ?? `কাস্টম মডেল টেস্ট (${selected.length}টি প্রশ্ন)`,
          examType: ExamType.CUSTOM_MOCK,
          examGroup: dto.examGroup ?? ExamCategoryGroup.BCS,
          status: ExamStatus.LIVE,
          durationMinutes: dto.durationMinutes,
          totalMarks: selected.length,
          passMarks: Math.round(selected.length * 0.4),
          negativeMarkPerWrong: dto.negativeMarkPerWrong ?? 0.25,
          randomizeQuestions: true,
          randomizeOptions: true,
          isPublished: true,
          createdById: userId,
        },
      });
      await tx.examQuestion.createMany({
        data: selected.map((q, idx) => ({ examId: exam.id, questionId: q.id, orderIndex: idx, marks: 1 })),
      });
      return exam;
    });
  }

  async startOrResumeAttempt(examId: string, userId: string, ipAddress?: string) {
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            question: {
              include: {
                options: {
                  orderBy: { orderIndex: 'asc' },
                  select: { id: true, optionKey: true, textEn: true, textBn: true, orderIndex: true },
                },
                category: { select: { nameEn: true, nameBn: true, slug: true } },
                topic: { select: { nameEn: true, nameBn: true, slug: true } },
              },
            },
          },
        },
      },
    });
    if (!exam) return null;

    let attempt = await this.prisma.examAttempt.findFirst({
      where: { examId, userId, status: AttemptStatus.IN_PROGRESS },
      include: { answers: true },
    });

    if (!attempt) {
      const qIds = exam.randomizeQuestions
        ? shuffle(exam.questions.map((eq) => eq.questionId))
        : exam.questions.map((eq) => eq.questionId);
      const optionOrderMap: Record<string, string[]> = {};
      for (const eq of exam.questions) {
        const keys = eq.question.options.map((o) => o.optionKey);
        optionOrderMap[eq.questionId] = exam.randomizeOptions ? shuffle(keys) : keys;
      }

      attempt = await this.prisma.examAttempt.create({
        data: {
          examId,
          userId,
          status: AttemptStatus.IN_PROGRESS,
          totalQuestions: exam.questions.length,
          totalMarks: exam.totalMarks || exam.questions.length,
          questionOrder: qIds as Prisma.InputJsonValue,
          optionOrder: optionOrderMap as Prisma.InputJsonValue,
          ipAddress,
        },
        include: { answers: true },
      });

      const verCode = `LMQ-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;
      await this.prisma.attendanceRecord.upsert({
        where: { userId_examId: { userId, examId } },
        update: { attemptId: attempt.id, status: AttendanceStatus.IN_PROGRESS },
        create: {
          verificationCode: verCode,
          userId,
          examId,
          attemptId: attempt.id,
          status: AttendanceStatus.IN_PROGRESS,
          totalMarks: attempt.totalMarks,
        },
      });
    }

    const orderIds = Array.isArray(attempt.questionOrder) ? (attempt.questionOrder as string[]) : [];
    const optMap = (attempt.optionOrder ?? {}) as Record<string, string[]>;
    const qMap = new Map(exam.questions.map((eq) => [eq.questionId, eq]));

    const orderedQuestions = (orderIds.length ? orderIds : exam.questions.map((eq) => eq.questionId))
      .map((qid) => qMap.get(qid))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .map((eq) => {
        const keys = optMap[eq.questionId];
        const opts = keys
          ? keys
              .map((k) => eq.question.options.find((o) => o.optionKey === k))
              .filter((o): o is NonNullable<typeof o> => Boolean(o))
          : eq.question.options;
        return {
          id: eq.question.id,
          marks: eq.marks,
          stemEn: eq.question.stemEn,
          stemBn: eq.question.stemBn,
          difficulty: eq.question.difficulty,
          source: eq.question.source,
          year: eq.question.year,
          category: eq.question.category,
          topic: eq.question.topic,
          options: opts,
        };
      });

    return {
      attempt: {
        id: attempt.id,
        examId: attempt.examId,
        status: attempt.status,
        startedAt: attempt.startedAt,
        totalQuestions: attempt.totalQuestions,
        totalMarks: attempt.totalMarks,
        tabSwitchCount: attempt.tabSwitchCount,
      },
      exam: {
        id: exam.id,
        titleEn: exam.titleEn,
        titleBn: exam.titleBn,
        durationMinutes: exam.durationMinutes,
        negativeMarkPerWrong: exam.negativeMarkPerWrong,
        instructions: exam.instructions,
        examGroup: exam.examGroup,
      },
      savedAnswers: attempt.answers.map((a) => ({
        questionId: a.questionId,
        selectedOptionKey: a.selectedOptionKey,
        isMarkedForReview: a.isMarkedForReview,
        timeSpentSeconds: a.timeSpentSeconds,
      })),
      questions: orderedQuestions,
    };
  }

  async saveAnswer(attemptId: string, userId: string, dto: SaveExamAnswerDto) {
    const attempt = await this.prisma.examAttempt.findFirst({
      where: { id: attemptId, userId, status: AttemptStatus.IN_PROGRESS },
    });
    if (!attempt) return null;

    return this.prisma.examAnswer.upsert({
      where: { attemptId_questionId: { attemptId, questionId: dto.questionId } },
      update: {
        selectedOptionKey: dto.selectedOptionKey ?? null,
        isMarkedForReview: dto.isMarkedForReview ?? false,
        timeSpentSeconds: dto.timeSpentSeconds ?? 0,
        savedAt: new Date(),
      },
      create: {
        attemptId,
        questionId: dto.questionId,
        selectedOptionKey: dto.selectedOptionKey ?? null,
        isMarkedForReview: dto.isMarkedForReview ?? false,
        timeSpentSeconds: dto.timeSpentSeconds ?? 0,
      },
    });
  }

  incrementTabSwitch(attemptId: string, userId: string) {
    return this.prisma.examAttempt.updateMany({
      where: { id: attemptId, userId, status: AttemptStatus.IN_PROGRESS },
      data: { tabSwitchCount: { increment: 1 } },
    });
  }

  async submitAttempt(attemptId: string, userId: string, autoSubmitted: boolean, timeSpentSeconds?: number) {
    return this.prisma.runInTransaction(async (tx) => {
      const attempt = await tx.examAttempt.findFirst({
        where: { id: attemptId, userId },
        include: {
          exam: { include: { questions: { include: { question: true } } } },
          answers: true,
        },
      });
      if (!attempt) return null;
      if (attempt.status !== AttemptStatus.IN_PROGRESS) {
        return attempt;
      }

      const answerMap = new Map(attempt.answers.map((a) => [a.questionId, a]));
      const neg = attempt.exam.negativeMarkPerWrong;
      let correctCount = 0;
      let wrongCount = 0;
      let unansweredCount = 0;
      let obtainedMarks = 0;
      let totalMarks = 0;

      for (const eq of attempt.exam.questions) {
        totalMarks += eq.marks;
        const ans = answerMap.get(eq.questionId);
        if (!ans || !ans.selectedOptionKey) {
          unansweredCount += 1;
          continue;
        }
        const isCorrect = ans.selectedOptionKey === eq.question.correctOptionKey;
        const marksAwarded = isCorrect ? eq.marks : -neg;
        if (isCorrect) correctCount += 1;
        else wrongCount += 1;
        obtainedMarks += marksAwarded;

        await tx.examAnswer.update({
          where: { id: ans.id },
          data: { isCorrect, marksAwarded },
        });
      }

      const answeredCount = correctCount + wrongCount;
      const accuracy = answeredCount > 0 ? Number(((correctCount / answeredCount) * 100).toFixed(1)) : 0;
      const finalMarks = Number(obtainedMarks.toFixed(2));
      const elapsed =
        timeSpentSeconds ?? Math.max(1, Math.round((Date.now() - attempt.startedAt.getTime()) / 1000));

      const betterCount = await tx.examAttempt.count({
        where: {
          examId: attempt.examId,
          status: { in: [AttemptStatus.SUBMITTED, AttemptStatus.AUTO_SUBMITTED] },
          obtainedMarks: { gt: finalMarks },
        },
      });
      const totalFinished = await tx.examAttempt.count({
        where: {
          examId: attempt.examId,
          status: { in: [AttemptStatus.SUBMITTED, AttemptStatus.AUTO_SUBMITTED] },
        },
      });
      const rank = betterCount + 1;
      const percentile =
        totalFinished > 0 ? Number((((totalFinished - betterCount) / (totalFinished + 1)) * 100).toFixed(1)) : 100;

      const submittedAt = new Date();
      const updated = await tx.examAttempt.update({
        where: { id: attempt.id },
        data: {
          status: autoSubmitted ? AttemptStatus.AUTO_SUBMITTED : AttemptStatus.SUBMITTED,
          submittedAt,
          autoSubmitted,
          timeSpentSeconds: elapsed,
          totalQuestions: attempt.exam.questions.length,
          answeredCount,
          correctCount,
          wrongCount,
          unansweredCount,
          obtainedMarks: finalMarks,
          totalMarks,
          accuracy,
          rank,
          percentile,
        },
      });

      await tx.attendanceRecord.upsert({
        where: { userId_examId: { userId, examId: attempt.examId } },
        update: {
          status: AttendanceStatus.SUBMITTED,
          submittedAt,
          obtainedMarks: finalMarks,
          totalMarks,
          accuracy,
          rank,
        },
        create: {
          verificationCode: `LMQ-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
          userId,
          examId: attempt.examId,
          attemptId: attempt.id,
          status: AttendanceStatus.SUBMITTED,
          submittedAt,
          obtainedMarks: finalMarks,
          totalMarks,
          accuracy,
          rank,
        },
      });

      await tx.notification.create({
        data: {
          userId,
          title: `Result Published: ${attempt.exam.titleEn}`,
          message: `You scored ${finalMarks}/${totalMarks} (${accuracy}% accuracy, Rank #${rank}).`,
          type: NotificationType.EXAM_RESULT,
          metadata: { examId: attempt.examId, attemptId: attempt.id },
        },
      });

      return updated;
    });
  }

  getAttemptResult(attemptId: string, userId: string, isAdmin = false) {
    return this.prisma.examAttempt.findFirst({
      where: isAdmin ? { id: attemptId } : { id: attemptId, userId },
      include: {
        exam: {
          include: {
            questions: {
              orderBy: { orderIndex: 'asc' },
              include: {
                question: {
                  include: {
                    options: { orderBy: { orderIndex: 'asc' } },
                    category: { select: { nameEn: true, nameBn: true, slug: true } },
                    topic: { select: { nameEn: true, nameBn: true, slug: true } },
                  },
                },
              },
            },
          },
        },
        answers: true,
        attendanceRecord: true,
      },
    });
  }

  findUserAttempts(userId: string) {
    return this.prisma.examAttempt.findMany({
      where: { userId },
      orderBy: { startedAt: 'desc' },
      include: {
        exam: { select: { id: true, slug: true, titleEn: true, titleBn: true, examType: true, examGroup: true, durationMinutes: true } },
        attendanceRecord: { select: { verificationCode: true, status: true } },
      },
    });
  }

  async monitorExam(examId: string) {
    const [exam, attempts] = await Promise.all([
      this.prisma.exam.findUnique({ where: { id: examId }, include: { _count: { select: { questions: true } } } }),
      this.prisma.examAttempt.findMany({
        where: { examId },
        orderBy: [{ obtainedMarks: 'desc' }, { timeSpentSeconds: 'asc' }],
        include: { user: { select: { id: true, name: true, email: true, studentCode: true } } },
      }),
    ]);

    return {
      exam,
      liveCount: attempts.filter((a) => a.status === AttemptStatus.IN_PROGRESS).length,
      submittedCount: attempts.filter((a) => a.status !== AttemptStatus.IN_PROGRESS).length,
      attempts,
    };
  }
}
