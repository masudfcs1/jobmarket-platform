import { Injectable, NotFoundException } from '@nestjs/common';
import { ExamCategoryGroup, ExamStatus, ExamType } from '@prisma/client';
import {
  CreateCustomMockDto,
  CreateExamDto,
  PublishExamDto,
  SaveExamAnswerDto,
  SubmitExamAttemptDto,
} from './dto/exam.dto';
import { ExamsRepository } from './exams.repository';

@Injectable()
export class ExamsService {
  constructor(private readonly examsRepo: ExamsRepository) {}

  list(params: { status?: ExamStatus; examType?: ExamType; examGroup?: ExamCategoryGroup; search?: string; includeDrafts?: boolean }) {
    return this.examsRepo.findAll(params);
  }

  async getOne(idOrSlug: string) {
    const exam = await this.examsRepo.findByIdOrSlug(idOrSlug);
    if (!exam) throw new NotFoundException('Exam not found');
    return exam;
  }

  create(dto: CreateExamDto, creatorId: string) {
    return this.examsRepo.createExam(dto, creatorId);
  }

  publish(id: string, dto: PublishExamDto) {
    return this.examsRepo.updatePublish(id, dto.isPublished, dto.status);
  }

  remove(id: string) {
    return this.examsRepo.deleteExam(id);
  }

  createCustomMock(dto: CreateCustomMockDto, userId: string) {
    return this.examsRepo.createCustomMock(dto, userId);
  }

  async start(examId: string, userId: string, ipAddress?: string) {
    const data = await this.examsRepo.startOrResumeAttempt(examId, userId, ipAddress);
    if (!data) throw new NotFoundException('Exam not found');
    return data;
  }

  async saveAnswer(attemptId: string, userId: string, dto: SaveExamAnswerDto) {
    const saved = await this.examsRepo.saveAnswer(attemptId, userId, dto);
    if (!saved) throw new NotFoundException('Active attempt not found');
    return saved;
  }

  recordTabSwitch(attemptId: string, userId: string) {
    return this.examsRepo.incrementTabSwitch(attemptId, userId);
  }

  async submit(attemptId: string, userId: string, dto: SubmitExamAttemptDto) {
    const res = await this.examsRepo.submitAttempt(attemptId, userId, !!dto.autoSubmitted, dto.timeSpentSeconds);
    if (!res) throw new NotFoundException('Attempt not found');
    return res;
  }

  async getResult(attemptId: string, userId: string, isAdmin = false) {
    const data = await this.examsRepo.getAttemptResult(attemptId, userId, isAdmin);
    if (!data) throw new NotFoundException('Result not found');
    return data;
  }

  myAttempts(userId: string) {
    return this.examsRepo.findUserAttempts(userId);
  }

  monitor(examId: string) {
    return this.examsRepo.monitorExam(examId);
  }
}
