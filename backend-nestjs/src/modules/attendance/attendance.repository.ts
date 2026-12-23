import { Injectable } from '@nestjs/common';
import { AttendanceStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';

@Injectable()
export class AttendanceRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByUser(userId: string) {
    return this.prisma.attendanceRecord.findMany({
      where: { userId },
      orderBy: { examDate: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, studentCode: true, profile: { select: { avatarUrl: true, targetExam: true } } } },
        exam: { select: { id: true, slug: true, titleEn: true, titleBn: true, examGroup: true, examType: true } },
      },
    });
  }

  findByVerificationCode(code: string) {
    return this.prisma.attendanceRecord.findUnique({
      where: { verificationCode: code },
      include: {
        user: { select: { name: true, studentCode: true, profile: { select: { avatarUrl: true, targetExam: true } } } },
        exam: { select: { titleEn: true, titleBn: true, examGroup: true, examType: true } },
      },
    });
  }

  findAll(params: { examId?: string; status?: AttendanceStatus; search?: string }) {
    return this.prisma.attendanceRecord.findMany({
      where: {
        ...(params.examId ? { examId: params.examId } : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(params.search
          ? {
              OR: [
                { verificationCode: { contains: params.search, mode: 'insensitive' } },
                { user: { name: { contains: params.search, mode: 'insensitive' } } },
                { user: { email: { contains: params.search, mode: 'insensitive' } } },
              ],
            }
          : {}),
      },
      orderBy: { examDate: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, studentCode: true } },
        exam: { select: { id: true, titleEn: true, titleBn: true, examGroup: true } },
      },
    });
  }

  verify(id: string, status: AttendanceStatus, verifierId: string, notes?: string) {
    return this.prisma.attendanceRecord.update({
      where: { id },
      data: {
        status,
        notes,
        verifiedById: verifierId,
        verifiedAt: new Date(),
      },
    });
  }

  getTotalPublishedExams() {
    return this.prisma.exam.count({ where: { isPublished: true } });
  }

  getGoal(userId: string) {
    return this.prisma.dailyGoal.findUnique({ where: { userId } });
  }
}
