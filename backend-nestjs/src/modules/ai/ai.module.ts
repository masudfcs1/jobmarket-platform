import { Body, Controller, Get, Injectable, Module, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { AiMode, Prisma } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { PrismaService } from '../../database/prisma/prisma.service';

export class AiAssistDto {
  @ApiProperty({ enum: AiMode }) @IsEnum(AiMode) mode!: AiMode;
  @ApiProperty() @IsString() prompt!: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() questionId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() topicId?: string;
  @ApiPropertyOptional({ default: 'bn' }) @IsOptional() @IsString() language?: string;
}

@Injectable()
export class AiService {
  constructor(private readonly prisma: PrismaService) {}

  async assist(userId: string, dto: AiAssistDto) {
    const question = dto.questionId
      ? await this.prisma.question.findUnique({
          where: { id: dto.questionId },
          include: { options: true, category: true, topic: true },
        })
      : null;

    const topic = dto.topicId
      ? await this.prisma.topic.findUnique({ where: { id: dto.topicId }, include: { subject: true } })
      : null;

    const disclaimer =
      'AI-Assisted Draft (Not Officially Verified) — Always cross-check against official BPSC/Bank/NTRCA verified solutions before exams.';

    let content: Record<string, unknown>;

    switch (dto.mode) {
      case AiMode.HINT:
        content = {
          title: 'Smart Exam Hint (Answer Hidden)',
          hintBn: question
            ? `এই প্রশ্নটি "${question.category.nameBn}" অংশের। মূল ধারণা ও অপশনগুলোর পার্থক্য যাচাই করে এলিমিনেশন মেথড ব্যবহার করুন।`
            : 'প্রশ্নের মূল কীওয়ার্ড চিহ্নিত করে অবাস্তব অপশনগুলো বাদ দিন।',
          hintEn: question
            ? `Focus on core principles of ${question.category.nameEn} (${question.topic?.nameEn ?? 'General'}). Eliminate distractors that confuse related dates or definitions.`
            : 'Identify the core keyword in the stem and eliminate extreme or unrelated options first.',
        };
        break;
      case AiMode.EXPLAIN:
        content = {
          title: 'Bilingual Concept Explanation',
          explanationBn:
            question?.explanationBn ??
            `আপনার প্রশ্ন "${dto.prompt}" এর মূল ধারণা: পরীক্ষায় এই টপিক থেকে নিয়মিত প্রশ্ন আসে। মূল সূত্র, সাল, ও ব্যতিক্রমী উদাহরণ আলাদাভাবে নোট করুন।`,
          explanationEn:
            question?.explanationEn ??
            `Concept breakdown for "${dto.prompt}": Review the primary rule, historical/legal context, and common distractors used in BCS/Bank/NTRCA MCQs.`,
          sourceHint: question?.source ?? 'Concept Study Guide',
        };
        break;
      case AiMode.STUDY_PLAN:
        content = {
          title: '7-Day Focused Study Plan',
          days: [
            { day: 'Day 1', focus: 'High-yield Bangla Grammar (Sandhi, Somash, Karok)', target: '40 MCQs + 1 Daily Live' },
            { day: 'Day 2', focus: 'English Prepositions, Idioms & Clauses', target: '40 MCQs + Error Review' },
            { day: 'Day 3', focus: 'Bangladesh Affairs (1952–1971 & Constitution)', target: '50 MCQs + Archive 2022–2025' },
            { day: 'Day 4', focus: 'Mathematics (Percentage, Profit-Loss, Interest)', target: '30 Timed Drills' },
            { day: 'Day 5', focus: 'International Affairs & General Science', target: '45 MCQs + Flashcards' },
            { day: 'Day 6', focus: 'ICT, Ethics, Geography & Current Affairs', target: '40 MCQs + Bookmark Review' },
            { day: 'Day 7', focus: 'Full Model Test + Weak Topic Revision', target: '1 Full Live Mock' },
          ],
        };
        break;
      case AiMode.FLASHCARDS:
        content = {
          title: `Revision Flashcards${topic ? ` — ${topic.nameEn}` : ''}`,
          cards: [
            { front: 'সংবিধানের ২৭ নং অনুচ্ছেদ কী নিশ্চিত করে?', back: 'সকল নাগরিক আইনের দৃষ্টিতে সমান (Equality before law).' },
            { front: 'OSI মডেলে কয়টি স্তর থাকে?', back: '৭টি স্তর (Physical → Application).' },
            { front: 'ICJ-এর সদর দপ্তর কোথায়?', back: 'দ্য হেগ, নেদারল্যান্ডস (Peace Palace).' },
            { front: '‘A bolt from the blue’ অর্থ কী?', back: 'সম্পূর্ণ অপ্রত্যাশিত বা আকস্মিক ঘটনা।' },
          ],
        };
        break;
      case AiMode.GENERATE_QUESTIONS:
        content = {
          title: 'AI-Drafted Practice MCQs (Requires Verifier Approval)',
          questions: [
            {
              stemEn: `Practice Question on ${topic?.nameEn ?? dto.prompt}: Which principle most strongly distinguishes high-yield exam items in this chapter?`,
              stemBn: `${topic?.nameBn ?? dto.prompt} ভিত্তিক অনুশীলন প্রশ্ন: এই অধ্যায়ের কোন দিকটি বিসিএস ও ব্যাংক পরীক্ষায় সবচেয়ে বেশি আসে?`,
              options: ['Core definitions & exceptions', 'Unverified trivia', 'Rare footnotes', 'Outdated statistics'],
              suggestedAnswer: 'A',
              isVerified: false,
            },
          ],
        };
        break;
      default:
        content = {
          title: 'AI Performance & Topic Summary',
          summaryEn: `Based on "${dto.prompt}", prioritize revising weak subjects below 65% accuracy, review repeated questions from the 2017–2026 archive, and keep negative marking under control by skipping low-confidence guesses.`,
          summaryBn: `"${dto.prompt}" বিশ্লেষণ অনুযায়ী ৬৫%-এর নিচে একিউরেসি থাকা টপিকগুলো আগে রিভাইস করুন এবং ২০১৭–২০২৬ আর্কাইভের রিপিটেড প্রশ্ন অনুশীলন করুন।`,
        };
        break;
    }

    const responsePayload = {
      mode: dto.mode,
      isVerified: false,
      disclaimer,
      content,
    };

    const record = await this.prisma.aiInteraction.create({
      data: {
        userId,
        mode: dto.mode,
        questionId: dto.questionId,
        topicId: dto.topicId,
        prompt: dto.prompt,
        response: responsePayload as Prisma.InputJsonValue,
        isVerified: false,
      },
    });

    return { id: record.id, ...responsePayload, createdAt: record.createdAt };
  }

  history(userId: string) {
    return this.prisma.aiInteraction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }
}

@ApiTags('AI Learning Assistant')
@ApiBearerAuth('JWT-auth')
@Controller('ai')
export class AiController {
  constructor(private readonly service: AiService) {}

  @Post('assist')
  @ResponseMessage('AI assistant response generated (unverified draft)')
  assist(@CurrentUser() user: AuthenticatedUser, @Body() dto: AiAssistDto) {
    return this.service.assist(user.id, dto);
  }

  @Get('history')
  @ResponseMessage('AI interaction history retrieved')
  history(@CurrentUser() user: AuthenticatedUser) {
    return this.service.history(user.id);
  }
}

@Module({
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
