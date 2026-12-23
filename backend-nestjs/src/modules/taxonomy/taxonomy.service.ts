import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto, CreateTopicDto, UpdateCategoryDto } from './dto/taxonomy.dto';
import { TaxonomyRepository } from './taxonomy.repository';

@Injectable()
export class TaxonomyService {
  constructor(private readonly taxonomyRepo: TaxonomyRepository) {}

  async listCategories() {
    const categories = await this.taxonomyRepo.findCategories();
    return categories.map((cat) => {
      const topicCount = cat.subcategories.reduce(
        (acc, sub) => acc + sub.subjects.reduce((sAcc, subj) => sAcc + subj._count.topics, 0),
        0,
      );
      return {
        id: cat.id,
        slug: cat.slug,
        nameEn: cat.nameEn,
        nameBn: cat.nameBn,
        description: cat.description,
        icon: cat.icon,
        color: cat.color,
        orderIndex: cat.orderIndex,
        questionCount: cat._count.questions,
        examCount: cat._count.exams,
        topicCount,
      };
    });
  }

  async getCategoryBySlug(slug: string) {
    const category = await this.taxonomyRepo.findCategoryBySlug(slug);
    if (!category) {
      throw new NotFoundException(`Category "${slug}" not found`);
    }
    return category;
  }

  async listTopics(params: { categorySlug?: string; search?: string; featured?: boolean }) {
    const topics = await this.taxonomyRepo.findTopics(params);
    return topics.map((t) => {
      const diffCounts = { EASY: 0, MEDIUM: 0, HARD: 0, EXPERT: 0 };
      for (const q of t.questions) {
        diffCounts[q.difficulty] += 1;
      }
      return {
        id: t.id,
        slug: t.slug,
        nameEn: t.nameEn,
        nameBn: t.nameBn,
        description: t.description,
        isFeatured: t.isFeatured,
        totalQuestions: t._count.questions,
        chapterCount: t._count.chapters,
        difficultyDistribution: diffCounts,
        subject: { id: t.subject.id, nameEn: t.subject.nameEn, nameBn: t.subject.nameBn },
        category: t.subject.subcategory.category,
      };
    });
  }

  async getTopicBySlug(slug: string) {
    const topic = await this.taxonomyRepo.findTopicBySlug(slug);
    if (!topic) {
      throw new NotFoundException(`Topic "${slug}" not found`);
    }
    return topic;
  }

  createCategory(dto: CreateCategoryDto) {
    return this.taxonomyRepo.createCategory(dto);
  }

  updateCategory(id: string, dto: UpdateCategoryDto) {
    return this.taxonomyRepo.updateCategory(id, dto);
  }

  deleteCategory(id: string) {
    return this.taxonomyRepo.deleteCategory(id);
  }

  createTopic(dto: CreateTopicDto) {
    return this.taxonomyRepo.createTopic(dto);
  }
}
