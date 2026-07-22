import { Controller, Get, Post, Body, Param, Delete, UseGuards, Query, Put, ParseIntPipe } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CurrentUser } from 'src/user/decorators/current-user.decorator';
import type { JWTPaylodType } from 'src/utils/types';
import { Roles } from 'src/user/decorators/user-role.decorator';
import { UserType } from '@prisma/client';
import { AuthRolesGuard } from 'src/user/guards/auth-roles.guard';

@Controller('api/product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN,UserType.NORMAL_USER)
  @Post()
  create(@Body() dto: CreateProductDto , @CurrentUser() payload:JWTPaylodType) {
    return this.productService.create(dto, payload.id);
  }

  @Get()
  findAll(@Query("title") title:string,
  @Query("minPrice") minPrice:string,
  @Query("maxPrice") maxPrice:string
  ) {
    return this.productService.findAll(title,minPrice,maxPrice);
  }

  @Get(':id')
  findOne(@Param('id',ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN)
  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(+id, dto);
  }

  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN)
  @Delete(':id')
  remove(@Param('id',ParseIntPipe) id: number) {
    return this.productService.remove(id);
  }
}
