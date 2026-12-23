import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import {
  BulkAssignQuestionsDto,
  BulkImportQuestionsDto,
  CreateQuestionDto,
  CreateQuestionReportDto,
  QuestionQueryDto,
  ResolveQuestionReportDto,
  UpdateQuestionDto,
  VerifyQuestionDto,
} from './dto/question.dto';
import { QuestionsRepository } from './questions.repository';

@Injectable()
export class QuestionsService {
  constructor(private readonly questionsRepo: QuestionsRepository) {}

  list(query: QuestionQueryDto) {
    return this.questionsRepo.findPaginated(query);
  }

  async getById(id: string) {
    const q = await this.questionsRepo.findById(id);
    if (!q) throw new NotFoundException('Question not found');
    return q;
  }

  getSummary() {
    return this.questionsRepo.getSummaryStats();
  }

  async create(dto: CreateQuestionDto, actorId: string) {
    const duplicate = await this.questionsRepo.findByContentHash(dto.stemEn);
    if (duplicate) {
      throw new ConflictException(`Duplicate question detected (ID: ${duplicate.id})`);
    }
    return this.questionsRepo.create(dto, actorId);
  }

  async update(id: string, dto: UpdateQuestionDto, actorId: string) {
    const updated = await this.questionsRepo.updateWithVersion(id, dto, actorId);
    if (!updated) throw new NotFoundException('Question not found');
    return updated;
  }

  async verify(id: string, dto: VerifyQuestionDto, verifierId: string) {
    await this.getById(id);
    return this.questionsRepo.verify(id, dto.status, verifierId);
  }

  async remove(id: string) {
    await this.getById(id);
    return this.questionsRepo.softDelete(id);
  }

  async bulkImport(dto: BulkImportQuestionsDto, actorId: string) {
    let created = 0;
    let skippedDuplicates = 0;
    const errors: string[] = [];

    for (let i = 0; i < dto.questions.length; i++) {
      const q = dto.questions[i];
      try {
        const dup = await this.questionsRepo.findByContentHash(q.stemEn);
        if (dup) {
          skippedDuplicates += 1;
          continue;
        }
        await this.questionsRepo.create(q, actorId);
        created += 1;
      } catch (err) {
        errors.push(`Row ${i + 1}: ${err instanceof Error ? err.message : 'Failed to import'}`);
      }
    }

    return { total: dto.questions.length, created, skippedDuplicates, errors };
  }

  bulkAssign(dto: BulkAssignQuestionsDto) {
    return this.questionsRepo.bulkAssign(dto.questionIds, {
      ...(dto.categoryId ? { categoryId: dto.categoryId } : {}),
      ...(dto.topicId ? { topicId: dto.topicId } : {}),
      ...(dto.status ? { status: dto.status } : {}),
    });
  }

  async report(questionId: string, userId: string, dto: CreateQuestionReportDto) {
    await this.getById(questionId);
    return this.questionsRepo.createReport(questionId, userId, dto.reason, dto.details);
  }

  listReports(status?: ReportStatus) {
    return this.questionsRepo.findReports(status);
  }

  resolveReport(id: string, dto: ResolveQuestionReportDto) {
    return this.questionsRepo.resolveReport(id, dto.status, dto.resolution);
  }
}
