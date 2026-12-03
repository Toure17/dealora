import {
  Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UploadedFiles, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AuthUser, CurrentUser, JwtAuthGuard, OptionalJwtGuard } from '../../common/auth';
import { CreateProductDto, ListProductsDto, ReviewDto, UpdateProductDto } from './products.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private s: ProductsService) {}

  @UseGuards(OptionalJwtGuard)
  @Get()
  list(@Query() q: ListProductsDto, @CurrentUser() u: AuthUser | null) {
    return this.s.list(q, u);
  }

  @UseGuards(OptionalJwtGuard)
  @Get(':id')
  detail(@Param('id') id: string, @CurrentUser() u: AuthUser | null) {
    return this.s.detail(id, u);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@CurrentUser() u: AuthUser, @Body() dto: CreateProductDto) {
    return this.s.create(u, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@CurrentUser() u: AuthUser, @Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.s.update(u, id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Delete(':id')
  remove(@CurrentUser() u: AuthUser, @Param('id') id: string) {
    return this.s.remove(u, id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/images')
  @UseInterceptors(FilesInterceptor('images', 8, { storage: memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 8 } }))
  addImages(@CurrentUser() u: AuthUser, @Param('id') id: string, @UploadedFiles() files: Express.Multer.File[]) {
    return this.s.addImages(u, id, files);
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Delete(':id/images/:imageId')
  removeImage(@CurrentUser() u: AuthUser, @Param('id') id: string, @Param('imageId') imageId: string) {
    return this.s.removeImage(u, id, imageId);
  }

  @Get(':id/reviews')
  reviews(@Param('id') id: string) {
    return this.s.reviews(id);
  }

  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Post(':id/reviews')
  review(@CurrentUser() u: AuthUser, @Param('id') id: string, @Body() dto: ReviewDto) {
    return this.s.review(u, id, dto);
  }
}
