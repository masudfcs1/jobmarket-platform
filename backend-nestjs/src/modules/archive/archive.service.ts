import { Injectable, NotFoundException } from '@nestjs/common';
import { ExamCategoryGroup } from '@prisma/client';
import { ArchiveRepository } from './archive.repository';
import { AttachArchiveQuestionsDto, CreateArchivePaperDto } from './dto/archive.dto';

@Injectable()
export class ArchiveService {
  constructor(private readonly archiveRepo: ArchiveRepository) {}

  listPapers(params: { year?: number; examGroup?: ExamCategoryGroup; search?: string; includeUnpublished?: boolean }) {
    return this.archiveRepo.findPapers(params);
  }

  async getPaperDetail(slugOrId: string) {
    const paper = await this.archiveRepo.findPaperDetail(slugOrId);
    if (!paper) throw new NotFoundException('Archive paper not found');
    return paper;
  }

  getAnalytics() {
    return this.archiveRepo.getAnalytics();
  }

  createPaper(dto: CreateArchivePaperDto) {
    return this.archiveRepo.createPaper(dto);
  }

  attachQuestions(id: string, dto: AttachArchiveQuestionsDto) {
    return this.archiveRepo.attachQuestions(id, dto.questionIds);
  }

  deletePaper(id: string) {
    return this.archiveRepo.deletePaper(id);
  }
}
