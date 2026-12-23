import { Injectable } from '@nestjs/common';
import { ExamCategoryGroup } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateArchivePaperDto } from './dto/archive.dto';

@Injectable()
export class ArchiveRepository {
  constructor(private readonly prisma: PrismaService) {}

  findPapers(params: { year?: number; examGroup?: ExamCategoryGroup; search?: string; includeUnpublished?: boolean }) {
    return this.prisma.archivePaper.findMany({
      where: {
        ...(params.includeUnpublished ? {} : { isPublished: true }),
        ...(params.year ? { year: params.year } : {}),
        ...(params.examGroup ? { examGroup: params.examGroup } : {}),
        ...(params.search
          ? {
              OR: [
                { titleEn: { contains: params.search, mode: 'insensitive' } },
                { titleBn: { contains: params.search, mode: 'insensitive' } },
                { source: { contains: params.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
      include: { _count: { select: { paperQuestions: true } } },
    });
  }

  findPaperDetail(slugOrId: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);
    return this.prisma.archivePaper.findFirst({
      where: isUuid ? { id: slugOrId } : { slug: slugOrId },
      include: {
        paperQuestions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            question: {
              include: {
                options: { orderBy: { orderIndex: 'asc' } },
                category: { select: { slug: true, nameEn: true, nameBn: true, color: true } },
                topic: { select: { slug: true, nameEn: true, nameBn: true } },
                appearances: true,
              },
            },
          },
        },
      },
    });
  }

  createPaper(dto: CreateArchivePaperDto) {
    return this.prisma.archivePaper.create({
      data: {
        slug: dto.slug,
        titleEn: dto.titleEn,
        titleBn: dto.titleBn,
        examGroup: dto.examGroup,
        year: dto.year,
        session: dto.session,
        durationMinutes: dto.durationMinutes ?? 120,
        totalMarks: dto.totalMarks ?? 200,
        negativeMark: dto.negativeMark ?? 0.5,
        pdfUrl: dto.pdfUrl,
        source: dto.source,
        description: dto.description,
        isPremium: dto.isPremium ?? false,
        isPublished: dto.isPublished ?? true,
      },
    });
  }

  async attachQuestions(paperId: string, questionIds: string[]) {
    return this.prisma.runInTransaction(async (tx) => {
      for (let i = 0; i < questionIds.length; i++) {
        await tx.archivePaperQuestion.upsert({
          where: { archivePaperId_questionId: { archivePaperId: paperId, questionId: questionIds[i] } },
          update: { orderIndex: i },
          create: { archivePaperId: paperId, questionId: questionIds[i], orderIndex: i, marks: 1 },
        });
      }
      const count = await tx.archivePaperQuestion.count({ where: { archivePaperId: paperId } });
      return tx.archivePaper.update({ where: { id: paperId }, data: { totalQuestions: count } });
    });
  }

  deletePaper(id: string) {
    return this.prisma.archivePaper.delete({ where: { id } });
  }

  async getAnalytics() {
    const [yearStats, examStats, categoryStats, repeatedQuestions, topTopics] = await Promise.all([
      this.prisma.question.groupBy({
        by: ['year'],
        where: { deletedAt: null, year: { not: null } },
        _count: true,
        orderBy: { year: 'asc' },
      }),
      this.prisma.question.groupBy({
        by: ['examGroup'],
        where: { deletedAt: null, examGroup: { not: null } },
        _count: true,
      }),
      this.prisma.category.findMany({
        select: {
          slug: true,
          nameEn: true,
          nameBn: true,
          color: true,
          _count: { select: { questions: true } },
        },
        orderBy: { orderIndex: 'asc' },
      }),
      this.prisma.question.findMany({
        where: { deletedAt: null, isRepeated: true },
        orderBy: { appearanceCount: 'desc' },
        take: 10,
        include: {
          category: { select: { nameEn: true, nameBn: true, slug: true } },
          topic: { select: { nameEn: true, nameBn: true, slug: true } },
          options: { orderBy: { orderIndex: 'asc' } },
        },
      }),
      this.prisma.topic.findMany({
        select: {
          slug: true,
          nameEn: true,
          nameBn: true,
          _count: { select: { questions: true } },
        },
        orderBy: { questions: { _count: 'desc' } },
        take: 8,
      }),
    ]);

    return {
      yearDistribution: yearStats.map((y) => ({ year: y.year, count: y._count })),
      examDistribution: examStats.map((e) => ({ examGroup: e.examGroup, count: e._count })),
      subjectDistribution: categoryStats.map((c) => ({
        slug: c.slug,
        nameEn: c.nameEn,
        nameBn: c.nameBn,
        color: c.color,
        count: c._count.questions,
      })),
      mostRepeatedQuestions: repeatedQuestions,
      mostRepeatedTopics: topTopics.map((t) => ({
        slug: t.slug,
        nameEn: t.nameEn,
        nameBn: t.nameBn,
        count: t._count.questions,
      })),
    };
  }
}
