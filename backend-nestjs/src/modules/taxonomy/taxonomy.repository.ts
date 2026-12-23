import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateCategoryDto, CreateTopicDto, UpdateCategoryDto } from './dto/taxonomy.dto';

@Injectable()
export class TaxonomyRepository {
  constructor(private readonly prisma: PrismaService) {}

  findCategories() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { orderIndex: 'asc' },
      include: {
        _count: {
          select: { subcategories: true, questions: true, exams: true },
        },
        subcategories: {
          include: {
            subjects: {
              include: {
                _count: { select: { topics: true } },
              },
            },
          },
        },
      },
    });
  }

  findCategoryBySlug(slug: string) {
    return this.prisma.category.findUnique({
      where: { slug },
      include: {
        _count: { select: { questions: true, exams: true } },
        subcategories: {
          orderBy: { orderIndex: 'asc' },
          include: {
            subjects: {
              orderBy: { orderIndex: 'asc' },
              include: {
                topics: {
                  orderBy: { orderIndex: 'asc' },
                  include: {
                    _count: { select: { questions: true, chapters: true } },
                    chapters: { orderBy: { orderIndex: 'asc' } },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  findTopics(params: { categorySlug?: string; search?: string; featured?: boolean }) {
    return this.prisma.topic.findMany({
      where: {
        ...(params.featured ? { isFeatured: true } : {}),
        ...(params.categorySlug
          ? { subject: { subcategory: { category: { slug: params.categorySlug } } } }
          : {}),
        ...(params.search
          ? {
              OR: [
                { nameEn: { contains: params.search, mode: 'insensitive' } },
                { nameBn: { contains: params.search, mode: 'insensitive' } },
                { slug: { contains: params.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ isFeatured: 'desc' }, { orderIndex: 'asc' }],
      include: {
        subject: {
          include: {
            subcategory: {
              include: { category: { select: { id: true, slug: true, nameEn: true, nameBn: true, color: true } } },
            },
          },
        },
        _count: { select: { questions: true, chapters: true } },
        questions: {
          where: { deletedAt: null },
          select: { id: true, difficulty: true },
        },
      },
    });
  }

  findTopicBySlug(slug: string) {
    return this.prisma.topic.findUnique({
      where: { slug },
      include: {
        subject: {
          include: {
            subcategory: {
              include: { category: { select: { id: true, slug: true, nameEn: true, nameBn: true, color: true } } },
            },
          },
        },
        chapters: { orderBy: { orderIndex: 'asc' }, include: { _count: { select: { questions: true } } } },
        _count: { select: { questions: true } },
      },
    });
  }

  createCategory(dto: CreateCategoryDto) {
    return this.prisma.category.create({ data: dto });
  }

  updateCategory(id: string, dto: UpdateCategoryDto) {
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  deleteCategory(id: string) {
    return this.prisma.category.delete({ where: { id } });
  }

  createTopic(dto: CreateTopicDto) {
    return this.prisma.topic.create({ data: dto });
  }
}
