import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CreateBookmarkDto, CreateCollectionDto, SubmitPracticeDto } from './dto/practice.dto';
import { PracticeService } from './practice.service';

@ApiTags('Practice & Bookmarks')
@ApiBearerAuth('JWT-auth')
@Controller('practice')
export class PracticeController {
  constructor(private readonly service: PracticeService) {}

  @Post('attempt')
  @ResponseMessage('Practice attempt recorded')
  attempt(@CurrentUser() user: AuthenticatedUser, @Body() dto: SubmitPracticeDto) {
    return this.service.submitAttempt(user.id, dto);
  }

  @Get('bookmarks')
  @ResponseMessage('Bookmarks retrieved')
  bookmarks(@CurrentUser() user: AuthenticatedUser, @Query('collectionId') collectionId?: string) {
    return this.service.listBookmarks(user.id, collectionId);
  }

  @Post('bookmarks')
  @ResponseMessage('Bookmark saved')
  saveBookmark(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateBookmarkDto) {
    return this.service.upsertBookmark(user.id, dto);
  }

  @Delete('bookmarks/:questionId')
  @ResponseMessage('Bookmark removed')
  removeBookmark(@CurrentUser() user: AuthenticatedUser, @Param('questionId', ParseUUIDPipe) questionId: string) {
    return this.service.removeBookmark(user.id, questionId);
  }

  @Get('collections')
  @ResponseMessage('Collections retrieved')
  collections(@CurrentUser() user: AuthenticatedUser) {
    return this.service.listCollections(user.id);
  }

  @Post('collections')
  @ResponseMessage('Collection created')
  createCollection(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateCollectionDto) {
    return this.service.createCollection(user.id, dto);
  }

  @Get('wrong-answers')
  @ResponseMessage('Previously incorrect questions retrieved')
  wrongAnswers(@CurrentUser() user: AuthenticatedUser) {
    return this.service.listWrongAnswers(user.id);
  }
}
