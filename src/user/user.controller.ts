import { Controller, Get, Post, Body, Put, Param, Delete, UseGuards, ParseIntPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { UserService } from './user.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from './guards/auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import type  { JWTPaylodType } from 'src/utils/types';
import { AuthRolesGuard } from './guards/auth-roles.guard';
import { Roles } from './decorators/user-role.decorator';
import { UserType } from '@prisma/client';
import { UpdateUserDto } from './dto/uptade.dto';


@Controller('api/user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post("register")
  register(@Body() registerDto: RegisterDto) {
    return this.userService.register(registerDto);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  login(@Body() dto:LoginDto){
    return this.userService.login(dto)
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
  remove(@Param('id',ParseIntPipe) id: number , @CurrentUser() payload:JWTPaylodType) {
    return this.userService.delete(id,payload);
  }
}
