import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateBookmarkDto, CreateCollectionDto, SubmitPracticeDto } from './dto/practice.dto';

@Injectable()
export class PracticeService {
  constructor(private readonly prisma: PrismaService) {}

  async submitAttempt(userId: string, dto: SubmitPracticeDto) {
    const question = await this.prisma.question.findFirst({ where: { id: dto.questionId, deletedAt: null } });
    if (!question) throw new NotFoundException('Question not found');

    const isCorrect = question.correctOptionKey === dto.selectedOptionKey;
    const attempt = await this.prisma.practiceAttempt.create({
      data: {
        userId,
        questionId: dto.questionId,
        selectedOptionKey: dto.selectedOptionKey,
        isCorrect,
        timeSpentSeconds: dto.timeSpentSeconds ?? 0,
        mode: dto.mode ?? 'TOPIC',
      },
    });

    const today = new Date();
    const existingGoal = await this.prisma.dailyGoal.findUnique({ where: { userId } });
    let currentStreak = 1;
    let longestStreak = 1;
    if (existingGoal) {
      const last = existingGoal.lastActiveDate;
      if (last) {
        const diffDays = Math.floor((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
        currentStreak = diffDays === 0 ? existingGoal.currentStreak : diffDays === 1 ? existingGoal.currentStreak + 1 : 1;
      }
      longestStreak = Math.max(existingGoal.longestStreak, currentStreak);
    }

    await this.prisma.dailyGoal.upsert({
      where: { userId },
      update: { currentStreak, longestStreak, lastActiveDate: today },
      create: { userId, currentStreak, longestStreak, lastActiveDate: today },
    });

    return {
      attempt,
      isCorrect,
      correctOptionKey: question.correctOptionKey,
      explanationEn: question.explanationEn,
      explanationBn: question.explanationBn,
      currentStreak,
    };
  }

  listBookmarks(userId: string, collectionId?: string) {
    return this.prisma.bookmark.findMany({
      where: { userId, ...(collectionId ? { collectionId } : {}) },
      orderBy: { createdAt: 'desc' },
      include: {
        collection: { select: { id: true, name: true, color: true } },
        question: {
          include: {
            options: { orderBy: { orderIndex: 'asc' } },
            category: { select: { slug: true, nameEn: true, nameBn: true, color: true } },
            topic: { select: { slug: true, nameEn: true, nameBn: true } },
          },
        },
      },
    });
  }

  upsertBookmark(userId: string, dto: CreateBookmarkDto) {
    return this.prisma.bookmark.upsert({
      where: { userId_questionId: { userId, questionId: dto.questionId } },
      update: {
        collectionId: dto.collectionId,
        note: dto.note,
        isDifficult: dto.isDifficult ?? false,
      },
      create: {
        userId,
        questionId: dto.questionId,
        collectionId: dto.collectionId,
        note: dto.note,
        isDifficult: dto.isDifficult ?? false,
      },
    });
  }

  removeBookmark(userId: string, questionId: string) {
    return this.prisma.bookmark.deleteMany({ where: { userId, questionId } });
  }

  listCollections(userId: string) {
    return this.prisma.bookmarkCollection.findMany({
      where: { userId },
      include: { _count: { select: { bookmarks: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  createCollection(userId: string, dto: CreateCollectionDto) {
    return this.prisma.bookmarkCollection.create({
      data: { userId, name: dto.name, description: dto.description, color: dto.color ?? '#0d9488' },
    });
  }

  listWrongAnswers(userId: string) {
    return this.prisma.practiceAttempt.findMany({
      where: { userId, isCorrect: false },
      orderBy: { createdAt: 'desc' },
      distinct: ['questionId'],
      take: 50,
      include: {
        question: {
          include: {
            options: { orderBy: { orderIndex: 'asc' } },
            category: { select: { slug: true, nameEn: true, nameBn: true } },
            topic: { select: { slug: true, nameEn: true, nameBn: true } },
          },
        },
      },
    });
  }
}
