import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserService } from 'src/user/user.service';
import { ProductService } from 'src/product/product.service';
import { JWTPaylodType } from 'src/utils/types';
import { UserType } from '@prisma/client';

@Injectable()
export class ReviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
    private readonly productService: ProductService,
  ) {}

  async create(productId: number, dto: CreateReviewDto, userId: number) {
    const product = await this.productService.findOne(productId);
    const user = await this.userService.currentUser(userId);

    const review = await this.prisma.review.create({
      data: {
        ...dto,

        user: {
          connect: {
            id: user.id,
          },
        },

        product: {
          connect: {
            id: product.id,
          },
        },
      },
    });
    return review;
  }

  async findAll(pageNumber: number, reviewPerPage: number) {
    return this.prisma.review.findMany({
      skip: reviewPerPage * (pageNumber - 1),
      take: reviewPerPage,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });
    if (!review) throw new NotFoundException('Yorum bulunamadi.');
    return review;
  }

  async update(id: number, dto: UpdateReviewDto, payload: JWTPaylodType) {
    const review = await this.getReviewBy(id);
    if (review.user?.id !== payload.id && payload.userType !== UserType.ADMIN) {
      throw new ForbiddenException(
        'Bu yorumu guncelleme hakkina sahip degilsiniz.',
      );
    }

    return await this.prisma.review.update({
      where: { id },
      data: { ...dto },
    });
  }

  async delete(id: number, payload: JWTPaylodType) {
    const review = await this.getReviewBy(id);
    if (review.user?.id !== payload.id && payload.userType !== UserType.ADMIN) {
      throw new ForbiddenException('Bu yorumu silme yetkiniz bulunmuyor.');
    }
    await this.prisma.review.delete({ where: { id: review.id } });
    return { message: 'yorum başarıyla silindi' };
  }

  private async getReviewBy(id: number) {
    const review = await this.prisma.review.findUnique({
      where: {
        id,
      },
      include: {
        user: true,
      },
    });

    if (!review) {
      throw new NotFoundException(`${id} numaralı yorum bulunamadı.`);
    }

    return review;
  }
}
