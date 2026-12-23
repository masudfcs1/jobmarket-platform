import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DifficultyLevel, ExamCategoryGroup, ExamStatus, ExamType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateExamDto {
  @ApiProperty() @IsString() slug!: string;
  @ApiProperty() @IsString() titleEn!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() titleBn?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() instructions?: string;
  @ApiPropertyOptional({ enum: ExamType }) @IsOptional() @IsEnum(ExamType) examType?: ExamType;
  @ApiPropertyOptional({ enum: ExamCategoryGroup }) @IsOptional() @IsEnum(ExamCategoryGroup) examGroup?: ExamCategoryGroup;
  @ApiPropertyOptional({ enum: ExamStatus }) @IsOptional() @IsEnum(ExamStatus) status?: ExamStatus;
  @ApiPropertyOptional() @IsOptional() @IsUUID() categoryId?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() startAt?: string;
  @ApiPropertyOptional() @IsOptional() @IsDateString() endAt?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(1) durationMinutes?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) negativeMarkPerWrong?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) passMarks?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() maxParticipants?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() randomizeQuestions?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() randomizeOptions?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPublished?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPremium?: boolean;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() @IsUUID('4', { each: true }) questionIds?: string[];
}

export class SaveExamAnswerDto {
  @ApiProperty() @IsUUID() questionId!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() selectedOptionKey?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isMarkedForReview?: boolean;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(0) timeSpentSeconds?: number;
}

export class SubmitExamAttemptDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() autoSubmitted?: boolean;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(0) timeSpentSeconds?: number;
}

export class CreateCustomMockDto {
  @ApiPropertyOptional() @IsOptional() @IsString() title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() categorySlug?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() topicSlug?: string;
  @ApiPropertyOptional({ enum: DifficultyLevel }) @IsOptional() @IsEnum(DifficultyLevel) difficulty?: DifficultyLevel;
  @ApiPropertyOptional({ enum: ExamCategoryGroup }) @IsOptional() @IsEnum(ExamCategoryGroup) examGroup?: ExamCategoryGroup;
  @ApiProperty({ default: 10 }) @Type(() => Number) @IsInt() @Min(1) @Max(200) questionCount!: number;
  @ApiProperty({ default: 15 }) @Type(() => Number) @IsInt() @Min(1) @Max(240) durationMinutes!: number;
  @ApiPropertyOptional({ default: 0.25 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) @Max(2) negativeMarkPerWrong?: number;
}

export class PublishExamDto {
  @ApiProperty() @IsBoolean() isPublished!: boolean;
  @ApiPropertyOptional({ enum: ExamStatus }) @IsOptional() @IsEnum(ExamStatus) status?: ExamStatus;
}
