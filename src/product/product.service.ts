import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserService } from 'src/user/user.service';

@Injectable()
export class ProductService {
  constructor(private readonly prisma:PrismaService , private readonly userService:UserService){}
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

  findAll() {
    return `This action returns all product`;
  }

  findOne(id: number) {
    return `This action returns a #${id} product`;
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    return `This action updates a #${id} product`;
  }

  remove(id: number) {
    return `This action removes a #${id} product`;
  }
}
