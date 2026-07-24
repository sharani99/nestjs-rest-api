import { BadRequestException, Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

import { UploadController } from './upload.controller';
import { UserModule } from 'src/user/user.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule,
    UserModule,
    MulterModule.register({
      storage: diskStorage({
        destination: './images',

        filename: (req, file, callback) => {
          const uniqueName =
            Date.now() + '-' + Math.round(Math.random() * 1_000_000);

          const extension = extname(file.originalname);

          callback(null, `${uniqueName}${extension}`);
        },
      }),

      fileFilter: (req, file, callback) => {
        if (!file.mimetype.startsWith('image/')) {
          return callback(
            new BadRequestException('Sadece fotoğraf yükleyebilirsiniz'),
            false,
          );
        }

        callback(null, true);
      },

      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  ],

  controllers: [UploadController],
})
export class UploadModule {}
