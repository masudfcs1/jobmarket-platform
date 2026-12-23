import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ReportStatus } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PermissionName } from '../../common/enums/permission.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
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
import { QuestionsService } from './questions.service';

@ApiTags('Questions')
@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Public()
  @Get()
  @ResponseMessage('Questions retrieved successfully')
  list(@Query() query: QuestionQueryDto) {
    return this.questionsService.list(query);
  }

  @Public()
  @Get('stats/summary')
  @ResponseMessage('Question bank summary retrieved')
  summary() {
    return this.questionsService.getSummary();
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.QUESTIONS_VERIFY)
  @Get('reports/all')
  @ResponseMessage('Question reports retrieved')
  listReports(@Query('status') status?: ReportStatus) {
    return this.questionsService.listReports(status);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.QUESTIONS_VERIFY)
  @Patch('reports/:id')
  @ResponseMessage('Question report updated')
  resolveReport(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ResolveQuestionReportDto) {
    return this.questionsService.resolveReport(id, dto);
  }

  @Public()
  @Get(':id')
  @ResponseMessage('Question retrieved successfully')
  getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.questionsService.getById(id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.QUESTIONS_CREATE)
  @Post()
  @ResponseMessage('Question created successfully')
  create(@Body() dto: CreateQuestionDto, @CurrentUser() user: AuthenticatedUser) {
    return this.questionsService.create(dto, user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.QUESTIONS_IMPORT)
  @Post('bulk-import')
  @ResponseMessage('Bulk question import completed')
  bulkImport(@Body() dto: BulkImportQuestionsDto, @CurrentUser() user: AuthenticatedUser) {
    return this.questionsService.bulkImport(dto, user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.QUESTIONS_UPDATE)
  @Post('bulk-assign')
  @ResponseMessage('Bulk assignment completed')
  bulkAssign(@Body() dto: BulkAssignQuestionsDto) {
    return this.questionsService.bulkAssign(dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.QUESTIONS_UPDATE)
  @Patch(':id')
  @ResponseMessage('Question updated with version snapshot')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateQuestionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.questionsService.update(id, dto, user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.QUESTIONS_VERIFY)
  @Post(':id/verify')
  @ResponseMessage('Question verification updated')
  verify(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VerifyQuestionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.questionsService.verify(id, dto, user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.QUESTIONS_DELETE)
  @Delete(':id')
  @ResponseMessage('Question deleted successfully')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.questionsService.remove(id);
  }

  @ApiBearerAuth('JWT-auth')
  @Post(':id/report')
  @ResponseMessage('Question report submitted')
  report(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateQuestionReportDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.questionsService.report(id, user.id, dto);
  }
}
