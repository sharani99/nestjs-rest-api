import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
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
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(+id, updateProductDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.remove(+id);
  }
}
