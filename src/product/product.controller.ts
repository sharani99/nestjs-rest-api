import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Query,
  Put,
  ParseIntPipe,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CurrentUser } from 'src/user/decorators/current-user.decorator';
import type { JWTPaylodType } from 'src/utils/types';
import { Roles } from 'src/user/decorators/user-role.decorator';
import { UserType } from '@prisma/client';
import { AuthRolesGuard } from 'src/user/guards/auth-roles.guard';
import { ApiOperation, ApiQuery, ApiResponse, ApiSecurity } from '@nestjs/swagger';
import { SkipThrottle, Throttle } from '@nestjs/throttler';

@Throttle({ default: { limit: 2, ttl: 10000 } })
@Controller('api/product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN, UserType.NORMAL_USER)
  @ApiSecurity('bearer')
  create(@Body() dto: CreateProductDto, @CurrentUser() payload: JWTPaylodType) {
    return this.productService.create(dto, payload.id);
  }

  @Get()
  @ApiResponse({ status: 200, description: 'Tüm ürünleri listeler' })
  @ApiOperation({ summary: 'Tüm ürünleri listeler' })
  @ApiQuery({
    name: 'title',
    required: false,
    type: 'string',
  })
  @ApiQuery({
    name: 'minPrice',
    required: false,
    type: 'string',
    description: 'minimum price',
  })
  @ApiQuery({
    name: 'maxPrice',
    required: false,
    type: 'string',
    description: 'maxsimum price',
  })
  @SkipThrottle()
  findAll(
    @Query('title') title: string,
    @Query('minPrice') minPrice: string,
    @Query('maxPrice') maxPrice: string,
  ) {
    return this.productService.findAll(title, minPrice, maxPrice);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Put(':id')
  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN)
  @ApiSecurity('bearer')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productService.update(+id, dto);
  }
  @Delete(':id')
  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN)
  @ApiSecurity('bearer')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productService.remove(id);
  }
}
