import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UploadedFile,
  BadRequestException,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from './guards/auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type { JWTPaylodType } from 'src/utils/types';
import { AuthRolesGuard } from './guards/auth-roles.guard';
import { Roles } from './decorators/user-role.decorator';
import { UserType } from '@prisma/client';
import { UpdateUserDto } from './dto/uptade.dto';
import type { Response } from 'express';
import { basename } from 'path';
import { FileInterceptor } from '@nestjs/platform-express';
import { ForgatPasswordDto } from './dto/forgat-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ApiBody, ApiConsumes, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ImageUploadDto } from './dto/image-upload.dto';

@ApiTags('Users1')
@Controller('api/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.userService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.userService.login(dto);
  }

  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN)
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @UseGuards(AuthGuard)
  @Get('current-user')
  currentUser(@CurrentUser() payload: JWTPaylodType) {
    return this.userService.currentUser(payload.id);
  }

  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN, UserType.NORMAL_USER)
  @Put()
  update(@CurrentUser() payload: JWTPaylodType, @Body() dto: UpdateUserDto) {
    return this.userService.update(payload.id, dto);
  }

  @UseGuards(AuthRolesGuard)
  @Roles(UserType.ADMIN, UserType.NORMAL_USER)
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTPaylodType,
  ) {
    return this.userService.delete(id, payload);
  }

  @Post('upload/image')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('user-image'))
  @ApiSecurity('bearer')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: ImageUploadDto, description: 'profile image' })
  uploadProfileImage(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() payload: JWTPaylodType,
  ) {
    if (!file) throw new BadRequestException('Dosya sağlanmadı!');
    return this.userService.setProfileImage(payload.id, file.filename);
  }

  @Delete('images/remove-profile-image')
  @UseGuards(AuthGuard)
  removeProfileImage(@CurrentUser() payload: JWTPaylodType) {
    return this.userService.removeProfileImage(payload.id);
  }

  @Get('images/:image')
  @UseGuards(AuthGuard)
  showPorfileImage(@Param('image') image: string, @Res() res: Response) {
    return res.sendFile(basename(image), { root: 'images/user' });
  }

  @Get('verify-email/:id/:verificationToken')
  verifyEmail(
    @Param('id', ParseIntPipe) id: number,
    @Param('verificationToken') verificationToken: string,
  ) {
    return this.userService.verifyEmail(id, verificationToken);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body() Body: ForgatPasswordDto) {
    return this.userService.sendResetPassword(Body.email);
  }

  @Get('reset-password/:id/:resetPasswordToken')
  getResetPassword(
    @Param('id', ParseIntPipe) id: number,
    @Param('resetPasswordToken') resetPasswordToken: string,
  ) {
    return this.userService.getResetPassword(id, resetPasswordToken);
  }

  @Post('reset-password')
  resetPassword(@Body() body: ResetPasswordDto) {
    return this.userService.resetPassword(body);
  }
}
