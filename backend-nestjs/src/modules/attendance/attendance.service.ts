import { Injectable, NotFoundException } from '@nestjs/common';
import { AttendanceStatus } from '@prisma/client';
import { AttendanceRepository } from './attendance.repository';
import { VerifyAttendanceDto } from './dto/attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(private readonly repo: AttendanceRepository) {}

  async getMyAttendance(userId: string) {
    const [records, totalPublishedExams, goal] = await Promise.all([
      this.repo.findByUser(userId),
      this.repo.getTotalPublishedExams(),
      this.repo.getGoal(userId),
    ]);

    const attended = records.length;
    const submitted = records.filter((r) => r.status === AttendanceStatus.SUBMITTED || r.status === AttendanceStatus.VERIFIED).length;
    const missed = Math.max(0, totalPublishedExams - attended);
    const avgScore = submitted > 0 ? Number((records.reduce((a, r) => a + r.obtainedMarks, 0) / submitted).toFixed(2)) : 0;
    const bestScore = records.length > 0 ? Math.max(...records.map((r) => r.obtainedMarks)) : 0;
    const attendancePct = totalPublishedExams > 0 ? Math.min(100, Number(((attended / totalPublishedExams) * 100).toFixed(1))) : 0;

    return {
      summary: {
        totalAttended: attended,
        totalMissed: missed,
        totalSubmitted: submitted,
        attendancePercentage: attendancePct,
        averageScore: avgScore,
        bestScore,
        currentStreak: goal?.currentStreak ?? 0,
      },
      records,
    };
  }

  async verifyByCode(code: string) {
    const record = await this.repo.findByVerificationCode(code);
    if (!record) throw new NotFoundException('Verification code not found');
    return record;
  }

  listAll(params: { examId?: string; status?: AttendanceStatus; search?: string }) {
    return this.repo.findAll(params);
  }

  verifyRecord(id: string, dto: VerifyAttendanceDto, verifierId: string) {
    return this.repo.verify(id, dto.status, verifierId, dto.notes);
  }
}
