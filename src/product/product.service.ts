import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserService } from 'src/user/user.service';

@Injectable()
export class ProductService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
  ) {}
  async create(dto: CreateProductDto, userId: number) {
    const user = await this.userService.currentUser(userId);

    const product = await this.prisma.product.create({
      data: {
        ...dto,
        title: dto.title.toLowerCase(),
        user: {
          connect: {
            id: user.id,
          },
        },
      },
    });

    return product;
  }

  async findAll(title?: string, minPrice?: string, maxPrice?: string) {
    const min = minPrice !== undefined ? Number(minPrice) : undefined;
    const max = maxPrice !== undefined ? Number(maxPrice) : undefined;

    if (
      (min !== undefined && !Number.isFinite(min)) ||
      (max !== undefined && !Number.isFinite(max)) ||
      (min !== undefined && max !== undefined && min > max)
    ) {
      throw new BadRequestException('Geçerli bir fiyat aralığı giriniz');
    }

    const product = await this.prisma.product.findMany({
      where: {
        ...(title ? { title: { contains: title, mode: 'insensitive' } } : {}),
        price: {
          ...(min !== undefined ? { gte: min } : {}),
          ...(max !== undefined ? { lte: max } : {}),
        },
      },
    });

    return product;
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new BadRequestException('Ürün bulunamadı');
    return product;
  }

  async update(id: number, dto: UpdateProductDto) {
    const { title, description, price } = dto;
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) throw new BadRequestException('Ürün bulunamadı');

    const newProduct = await this.prisma.product.update({
      where: { id },
      data: { title, description, price },
    });
    return newProduct;
  }

  async remove(id: number) {
    await this.findOne(id);
    const product = await this.prisma.product.delete({ where: { id } });
    return `${product.title} ürün silindi`;
  }
}
