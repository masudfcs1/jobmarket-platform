import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ExamCategoryGroup, ExamStatus, ExamType } from '@prisma/client';
import { Request } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PermissionName } from '../../common/enums/permission.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import {
  CreateCustomMockDto,
  CreateExamDto,
  PublishExamDto,
  SaveExamAnswerDto,
  SubmitExamAttemptDto,
} from './dto/exam.dto';
import { ExamsService } from './exams.service';

@ApiTags('Exams')
@Controller('exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Public()
  @Get()
  @ResponseMessage('Exams retrieved successfully')
  list(
    @Query('status') status?: ExamStatus,
    @Query('examType') examType?: ExamType,
    @Query('examGroup') examGroup?: ExamCategoryGroup,
    @Query('search') search?: string,
    @Query('includeDrafts') includeDrafts?: string,
  ) {
    return this.examsService.list({
      status,
      examType,
      examGroup,
      search,
      includeDrafts: includeDrafts === 'true',
    });
  }

  @ApiBearerAuth('JWT-auth')
  @Get('my/attempts')
  @ResponseMessage('Attempt history retrieved')
  myAttempts(@CurrentUser() user: AuthenticatedUser) {
    return this.examsService.myAttempts(user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Post('custom-mock')
  @ResponseMessage('Custom mock test created')
  createCustomMock(@Body() dto: CreateCustomMockDto, @CurrentUser() user: AuthenticatedUser) {
    return this.examsService.createCustomMock(dto, user.id);
  }

  @Public()
  @Get(':idOrSlug')
  @ResponseMessage('Exam details retrieved')
  getOne(@Param('idOrSlug') idOrSlug: string) {
    return this.examsService.getOne(idOrSlug);
  }

  @ApiBearerAuth('JWT-auth')
  @Post(':id/start')
  @ResponseMessage('Exam session started')
  start(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: AuthenticatedUser, @Req() req: Request) {
    return this.examsService.start(id, user.id, req.ip);
  }

  @ApiBearerAuth('JWT-auth')
  @Patch('attempts/:attemptId/answer')
  @ResponseMessage('Answer auto-saved')
  saveAnswer(
    @Param('attemptId', ParseUUIDPipe) attemptId: string,
    @Body() dto: SaveExamAnswerDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.examsService.saveAnswer(attemptId, user.id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Post('attempts/:attemptId/tab-switch')
  @ResponseMessage('Tab switch recorded')
  tabSwitch(@Param('attemptId', ParseUUIDPipe) attemptId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.examsService.recordTabSwitch(attemptId, user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Post('attempts/:attemptId/submit')
  @ResponseMessage('Exam submitted and graded')
  submit(
    @Param('attemptId', ParseUUIDPipe) attemptId: string,
    @Body() dto: SubmitExamAttemptDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.examsService.submit(attemptId, user.id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Get('attempts/:attemptId/result')
  @ResponseMessage('Exam result retrieved')
  getResult(@Param('attemptId', ParseUUIDPipe) attemptId: string, @CurrentUser() user: AuthenticatedUser) {
    const isAdmin = user.roles.includes('SUPER_ADMIN') || user.roles.includes('ADMIN') || user.roles.includes('EXAM_MANAGER');
    return this.examsService.getResult(attemptId, user.id, isAdmin);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.EXAMS_MANAGE)
  @Post()
  @ResponseMessage('Exam created successfully')
  create(@Body() dto: CreateExamDto, @CurrentUser() user: AuthenticatedUser) {
    return this.examsService.create(dto, user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.EXAMS_MANAGE)
  @Patch(':id/publish')
  @ResponseMessage('Exam publication status updated')
  publish(@Param('id', ParseUUIDPipe) id: string, @Body() dto: PublishExamDto) {
    return this.examsService.publish(id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.EXAMS_MONITOR)
  @Get(':id/monitor')
  @ResponseMessage('Live exam monitoring data retrieved')
  monitor(@Param('id', ParseUUIDPipe) id: string) {
    return this.examsService.monitor(id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.EXAMS_MANAGE)
  @Delete(':id')
  @ResponseMessage('Exam deleted')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.examsService.remove(id);
  }
}
