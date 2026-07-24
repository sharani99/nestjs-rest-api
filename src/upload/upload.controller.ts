import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { basename } from 'path';
import { AuthGuard } from 'src/user/guards/auth.guard';

@Controller('api/upload')
export class UploadController {
  @Post()
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('image'))
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Fotoğraf seçilmedi');
    }

    return {
      message: 'Fotoğraf başarıyla yüklendi',
      filename: file.filename,
      imageUrl: `/images/${file.filename}`,
    };
  }

  @Get(':image')
  showUploadedImage(@Param('image') image: string, @Res() res: Response) {
    return res.sendFile(basename(image), { root: 'images' });
  }
}
