import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PracticeMode } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, IsUUID, MaxLength, Min } from 'class-validator';

export class SubmitPracticeDto {
  @ApiProperty() @IsUUID() questionId!: string;
  @ApiProperty() @IsString() selectedOptionKey!: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(0) timeSpentSeconds?: number;
  @ApiPropertyOptional({ enum: PracticeMode }) @IsOptional() @IsEnum(PracticeMode) mode?: PracticeMode;
}

export class CreateBookmarkDto {
  @ApiProperty() @IsUUID() questionId!: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() collectionId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(1000) note?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isDifficult?: boolean;
}

export class CreateCollectionDto {
  @ApiProperty() @IsString() @MaxLength(100) name!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(300) description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(30) color?: string;
}
