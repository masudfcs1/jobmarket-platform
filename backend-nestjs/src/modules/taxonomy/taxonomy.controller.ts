import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { PermissionName } from '../../common/enums/permission.enum';
import { CreateCategoryDto, CreateTopicDto, UpdateCategoryDto } from './dto/taxonomy.dto';
import { TaxonomyService } from './taxonomy.service';

@ApiTags('Taxonomy')
@Controller('taxonomy')
export class TaxonomyController {
  constructor(private readonly taxonomyService: TaxonomyService) {}

  @Public()
  @Get('categories')
  @ResponseMessage('Categories retrieved successfully')
  listCategories() {
    return this.taxonomyService.listCategories();
  }

  @Public()
  @Get('categories/:slug')
  @ResponseMessage('Category retrieved successfully')
  getCategory(@Param('slug') slug: string) {
    return this.taxonomyService.getCategoryBySlug(slug);
  }

  @Public()
  @Get('topics')
  @ResponseMessage('Topics retrieved successfully')
  listTopics(
    @Query('categorySlug') categorySlug?: string,
    @Query('search') search?: string,
    @Query('featured') featured?: string,
  ) {
    return this.taxonomyService.listTopics({
      categorySlug,
      search,
      featured: featured === 'true',
    });
  }

  @Public()
  @Get('topics/:slug')
  @ResponseMessage('Topic retrieved successfully')
  getTopic(@Param('slug') slug: string) {
    return this.taxonomyService.getTopicBySlug(slug);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.CATEGORIES_MANAGE)
  @Post('categories')
  @ResponseMessage('Category created')
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.taxonomyService.createCategory(dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.CATEGORIES_MANAGE)
  @Patch('categories/:id')
  @ResponseMessage('Category updated')
  updateCategory(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCategoryDto) {
    return this.taxonomyService.updateCategory(id, dto);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.CATEGORIES_MANAGE)
  @Delete('categories/:id')
  @ResponseMessage('Category deleted')
  deleteCategory(@Param('id', ParseUUIDPipe) id: string) {
    return this.taxonomyService.deleteCategory(id);
  }

  @ApiBearerAuth('JWT-auth')
  @Permissions(PermissionName.CATEGORIES_MANAGE)
  @Post('topics')
  @ResponseMessage('Topic created')
  createTopic(@Body() dto: CreateTopicDto) {
    return this.taxonomyService.createTopic(dto);
  }
}
