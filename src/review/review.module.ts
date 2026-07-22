import { Module } from '@nestjs/common';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { ProductModule } from 'src/product/product.module';
import { UserModule } from 'src/user/user.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports:[
    ProductModule,
    UserModule,
    JwtModule
  ],
  controllers: [ReviewController],
  providers: [ReviewService],

})
export class ReviewModule {}
