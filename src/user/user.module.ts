import { BadRequestException, Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from 'src/prisma/prsima.module';
import { AuthProvider } from './auth.provider';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [
    MailModule,
    PrismaModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '7d',
        },
      }),
    }),
    MulterModule.register({
      storage: diskStorage({
        destination: './images/user',

        filename(req, file, cb) {
          const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1000000)}`;

          const filename = `${uniqueName}-${file.originalname}`;

          cb(null, filename);
        },
      }),

      fileFilter(req, file, cb) {
        if (file.mimetype.startsWith('image')) {
          cb(null, true);
        } else {
          cb(
            new BadRequestException('Bu tür dosyaları yükleyemezsiniz'),
            false,
          );
        }
      },
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  ],
  controllers: [UserController],
  providers: [UserService, AuthProvider],
  exports: [UserService],
})
export class UserModule {}
