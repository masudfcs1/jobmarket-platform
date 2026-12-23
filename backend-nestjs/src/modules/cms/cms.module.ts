import {
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { CmsContentType } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PermissionName } from '../../common/enums/permission.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { PrismaService } from '../../database/prisma/prisma.service';

export class UpsertCmsDto {
  @ApiProperty({ enum: CmsContentType }) @IsEnum(CmsContentType) type!: CmsContentType;
  @ApiProperty() @IsString() slug!: string;
  @ApiProperty() @IsString() titleEn!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() titleBn?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() subtitleEn?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() subtitleBn?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bodyEn?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bodyBn?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() imageUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPublished?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsInt() orderIndex?: number;
}

@Injectable()
export class CmsService {
  constructor(private readonly prisma: PrismaService) {}

  list(type?: CmsContentType, includeDrafts = false) {
    return this.prisma.cmsContent.findMany({
      where: {
        ...(type ? { type } : {}),
        ...(includeDrafts ? {} : { isPublished: true }),
      },
      orderBy: [{ type: 'asc' }, { orderIndex: 'asc' }],
    });
  }

  async getBySlug(slug: string) {
    const item = await this.prisma.cmsContent.findUnique({ where: { slug } });
    if (!item) throw new NotFoundException('Content not found');
    return item;
  }

  create(dto: UpsertCmsDto, authorId: string) {
    return this.prisma.cmsContent.create({
      data: { ...dto, authorId, publishedAt: dto.isPublished === false ? null : new Date() },
    });
  }

  update(id: string, dto: Partial<UpsertCmsDto>) {
    return this.prisma.cmsContent.update({ where: { id }, data: dto });
  }

  remove(id: string) {
    return this.prisma.cmsContent.delete({ where: { id } });
  }
}

@ApiTags('CMS Content')
@Controller('cms')
export class CmsController {
  constructor(private readonly service: CmsService) {}

  @Public()
  @Get()
  @ResponseMessage('CMS content retrieved')
  list(@Query('type') type?: CmsContentType, @Query('includeDrafts') includeDrafts?: string) {
    return this.service.list(type, includeDrafts === 'true');
  }

  @Public()
  @Get(':slug')
  @ResponseMessage('Content retrieved')
  getBySlug(@Param('slug') slug: string) {
    return this.service.getBySlug(slug);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.CMS_MANAGE)
  @Post()
  @ResponseMessage('CMS content created')
  create(@Body() dto: UpsertCmsDto, @CurrentUser() user: AuthenticatedUser) {
    return this.service.create(dto, user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.CMS_MANAGE)
  @Patch(':id')
  @ResponseMessage('CMS content updated')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpsertCmsDto) {
    return this.service.update(id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.CMS_MANAGE)
  @Delete(':id')
  @ResponseMessage('CMS content deleted')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}

@Module({
  controllers: [CmsController],
  providers: [CmsService],
})
export class CmsModule {}
