import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ExamCategoryGroup } from '@prisma/client';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PermissionName } from '../../common/enums/permission.enum';
import { ArchiveService } from './archive.service';
import { AttachArchiveQuestionsDto, CreateArchivePaperDto } from './dto/archive.dto';

@ApiTags('Archive')
@Controller('archive')
export class ArchiveController {
  constructor(private readonly archiveService: ArchiveService) {}

  @Public()
  @Get('papers')
  @ResponseMessage('Archive papers retrieved')
  listPapers(
    @Query('year') year?: string,
    @Query('examGroup') examGroup?: ExamCategoryGroup,
    @Query('search') search?: string,
  ) {
    return this.archiveService.listPapers({
      year: year ? Number(year) : undefined,
      examGroup,
      search,
    });
  }

  @Public()
  @Get('analytics')
  @ResponseMessage('Archive analytics retrieved')
  analytics() {
    return this.archiveService.getAnalytics();
  }

  @Public()
  @Get('papers/:slugOrId')
  @ResponseMessage('Archive paper retrieved')
  getPaper(@Param('slugOrId') slugOrId: string) {
    return this.archiveService.getPaperDetail(slugOrId);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.ARCHIVE_MANAGE)
  @Post('papers')
  @ResponseMessage('Archive paper created')
  createPaper(@Body() dto: CreateArchivePaperDto) {
    return this.archiveService.createPaper(dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.ARCHIVE_MANAGE)
  @Post('papers/:id/questions')
  @ResponseMessage('Questions attached to archive paper')
  attachQuestions(@Param('id', ParseUUIDPipe) id: string, @Body() dto: AttachArchiveQuestionsDto) {
    return this.archiveService.attachQuestions(id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.ARCHIVE_MANAGE)
  @Delete('papers/:id')
  @ResponseMessage('Archive paper deleted')
  deletePaper(@Param('id', ParseUUIDPipe) id: string) {
    return this.archiveService.deletePaper(id);
  }
}
