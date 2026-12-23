import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ExamCategoryGroup } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';

export class CreateArchivePaperDto {
  @ApiProperty() @IsString() slug!: string;
  @ApiProperty() @IsString() titleEn!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() titleBn?: string;
  @ApiProperty({ enum: ExamCategoryGroup }) @IsEnum(ExamCategoryGroup) examGroup!: ExamCategoryGroup;
  @ApiProperty() @Type(() => Number) @IsInt() @Min(2000) @Max(2050) year!: number;
  @ApiPropertyOptional() @IsOptional() @IsString() session?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(5) durationMinutes?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() totalMarks?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() negativeMark?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() pdfUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() source?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPremium?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPublished?: boolean;
}

export class AttachArchiveQuestionsDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  questionIds!: string[];
}
