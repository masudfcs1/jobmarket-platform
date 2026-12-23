import { Injectable } from '@nestjs/common';
import { Prisma, QuestionStatus, ReportStatus } from '@prisma/client';
import { createHash } from 'crypto';
import { PrismaService } from '../../database/prisma/prisma.service';
import { buildPaginationMeta, calculateSkip } from '../../shared/pagination/pagination.util';
import { CreateQuestionDto, QuestionQueryDto, UpdateQuestionDto } from './dto/question.dto';

function computeHash(text: string): string {
  return createHash('sha256').update(text.trim().toLowerCase()).digest('hex');
}

@Injectable()
export class QuestionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPaginated(query: QuestionQueryDto) {
    const where: Prisma.QuestionWhereInput = {
      deletedAt: null,
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.categorySlug ? { category: { slug: query.categorySlug } } : {}),
      ...(query.topicId ? { topicId: query.topicId } : {}),
      ...(query.topicSlug ? { topic: { slug: query.topicSlug } } : {}),
      ...(query.examGroup ? { examGroup: query.examGroup } : {}),
      ...(query.year ? { year: query.year } : {}),
      ...(query.difficulty ? { difficulty: query.difficulty } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.isRepeated !== undefined ? { isRepeated: query.isRepeated } : {}),
      ...(query.search
        ? {
            OR: [
              { stemEn: { contains: query.search, mode: 'insensitive' } },
              { stemBn: { contains: query.search, mode: 'insensitive' } },
              { source: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const allowedSorts = ['createdAt', 'year', 'appearanceCount', 'difficulty'] as const;
    const sortBy = (allowedSorts as readonly string[]).includes(query.sortBy)
      ? query.sortBy
      : 'createdAt';

    const [items, total] = await Promise.all([
      this.prisma.question.findMany({
        where,
        skip: calculateSkip(query.page, query.limit),
        take: query.limit,
        orderBy: { [sortBy]: query.sortOrder },
        include: {
          category: { select: { id: true, slug: true, nameEn: true, nameBn: true, color: true } },
          subject: { select: { id: true, slug: true, nameEn: true, nameBn: true } },
          topic: { select: { id: true, slug: true, nameEn: true, nameBn: true } },
          options: { orderBy: { orderIndex: 'asc' } },
          _count: { select: { appearances: true, versions: true, reports: true } },
        },
      }),
      this.prisma.question.count({ where }),
    ]);

    return { items, meta: buildPaginationMeta(total, query.page, query.limit) };
  }

  findById(id: string) {
    return this.prisma.question.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: { select: { id: true, slug: true, nameEn: true, nameBn: true, color: true } },
        subject: { select: { id: true, slug: true, nameEn: true, nameBn: true } },
        topic: { select: { id: true, slug: true, nameEn: true, nameBn: true } },
        options: { orderBy: { orderIndex: 'asc' } },
        appearances: { orderBy: { year: 'desc' } },
        versions: { orderBy: { version: 'desc' }, take: 10 },
      },
    });
  }

  findByContentHash(stemEn: string) {
    return this.prisma.question.findUnique({ where: { contentHash: computeHash(stemEn) } });
  }

  create(dto: CreateQuestionDto, actorId: string) {
    const hash = computeHash(dto.stemEn);
    return this.prisma.question.create({
      data: {
        categoryId: dto.categoryId,
        subjectId: dto.subjectId,
        topicId: dto.topicId,
        chapterId: dto.chapterId,
        stemEn: dto.stemEn,
        stemBn: dto.stemBn,
        correctOptionKey: dto.correctOptionKey,
        explanationEn: dto.explanationEn,
        explanationBn: dto.explanationBn,
        difficulty: dto.difficulty ?? 'MEDIUM',
        status: dto.status ?? QuestionStatus.PENDING_REVIEW,
        examGroup: dto.examGroup,
        year: dto.year,
        source: dto.source,
        reference: dto.reference,
        tags: dto.tags ?? [],
        isRepeated: dto.isRepeated ?? false,
        contentHash: hash,
        createdById: actorId,
        options: {
          create: dto.options.map((opt, idx) => ({
            optionKey: opt.optionKey,
            textEn: opt.textEn,
            textBn: opt.textBn,
            isCorrect: opt.optionKey === dto.correctOptionKey || !!opt.isCorrect,
            orderIndex: idx,
          })),
        },
      },
      include: { options: { orderBy: { orderIndex: 'asc' } }, category: true, topic: true },
    });
  }

  async updateWithVersion(id: string, dto: UpdateQuestionDto, actorId: string) {
    return this.prisma.runInTransaction(async (tx) => {
      const existing = await tx.question.findFirst({
        where: { id, deletedAt: null },
        include: { options: true },
      });
      if (!existing) return null;

      await tx.questionVersion.create({
        data: {
          questionId: id,
          version: existing.version,
          snapshot: existing as unknown as Prisma.InputJsonValue,
          changeNote: dto.changeNote ?? 'Updated via admin panel',
          changedBy: actorId,
        },
      });

      if (dto.options) {
        await tx.questionOption.deleteMany({ where: { questionId: id } });
      }

      return tx.question.update({
        where: { id },
        data: {
          categoryId: dto.categoryId,
          subjectId: dto.subjectId,
          topicId: dto.topicId,
          stemEn: dto.stemEn,
          stemBn: dto.stemBn,
          correctOptionKey: dto.correctOptionKey,
          explanationEn: dto.explanationEn,
          explanationBn: dto.explanationBn,
          difficulty: dto.difficulty,
          status: dto.status,
          examGroup: dto.examGroup,
          year: dto.year,
          source: dto.source,
          reference: dto.reference,
          tags: dto.tags,
          isRepeated: dto.isRepeated,
          version: { increment: 1 },
          ...(dto.options
            ? {
                options: {
                  create: dto.options.map((opt, idx) => ({
                    optionKey: opt.optionKey,
                    textEn: opt.textEn,
                    textBn: opt.textBn,
                    isCorrect:
                      opt.optionKey === (dto.correctOptionKey ?? existing.correctOptionKey) ||
                      !!opt.isCorrect,
                    orderIndex: idx,
                  })),
                },
              }
            : {}),
        },
        include: { options: { orderBy: { orderIndex: 'asc' } }, category: true, topic: true },
      });
    });
  }

  verify(id: string, status: QuestionStatus, verifierId: string) {
    return this.prisma.question.update({
      where: { id },
      data: {
        status,
        verifiedById: verifierId,
        verifiedAt: new Date(),
      },
    });
  }

  softDelete(id: string) {
    return this.prisma.question.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  bulkAssign(questionIds: string[], data: { categoryId?: string; topicId?: string; status?: QuestionStatus }) {
    return this.prisma.question.updateMany({
      where: { id: { in: questionIds }, deletedAt: null },
      data,
    });
  }

  async getSummaryStats() {
    const [total, byStatus, byDifficulty, byExamGroup, repeatedCount] = await Promise.all([
      this.prisma.question.count({ where: { deletedAt: null } }),
      this.prisma.question.groupBy({ by: ['status'], where: { deletedAt: null }, _count: true }),
      this.prisma.question.groupBy({ by: ['difficulty'], where: { deletedAt: null }, _count: true }),
      this.prisma.question.groupBy({ by: ['examGroup'], where: { deletedAt: null }, _count: true }),
      this.prisma.question.count({ where: { deletedAt: null, isRepeated: true } }),
    ]);

    return { total, repeatedCount, byStatus, byDifficulty, byExamGroup };
  }

  createReport(questionId: string, userId: string, reason: string, details?: string) {
    return this.prisma.questionReport.create({
      data: { questionId, userId, reason, details },
    });
  }

  findReports(status?: ReportStatus) {
    return this.prisma.questionReport.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
      include: {
        question: { select: { id: true, stemEn: true, stemBn: true, source: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  resolveReport(id: string, status: ReportStatus, resolution?: string) {
    return this.prisma.questionReport.update({
      where: { id },
      data: { status, resolution },
    });
  }
}
