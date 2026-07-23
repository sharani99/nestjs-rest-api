import {  BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthProvider } from './auth.provider';
import { UpdateUserDto } from './dto/uptade.dto';
import { JWTPaylodType } from 'src/utils/types';
import { basename, join } from 'path';
import { existsSync} from 'fs';
import { unlink } from 'fs/promises';

@Injectable()
export class UserService {
  constructor(private readonly prisma:PrismaService, private readonly authProvider:AuthProvider){}
  async register(dto: RegisterDto) {
    return this.authProvider.register(dto);  
  }

  async login(dto: LoginDto) {
    return this.authProvider.login(dto);
}

  async findAll() {
    const user = await this.prisma.user.findMany();
    return {user} ;
  }

  async currentUser(id: number) {
    const  user = await this.prisma.user.findUnique({where:{id}});
    if(!user) throw new BadRequestException('Kullanıcı bulunamadı');
    return user;
  }

  async update(id: number, dto: UpdateUserDto) {
    const {username,password} = dto;
  await this.currentUser(id);
  const user = await this.prisma.user.update({
    where: { id },
    data: {
      username,
      password: password ? await this.authProvider.hashPassword(password) : undefined,
    },
  });
  return user
}

  async delete(id: number, payload: JWTPaylodType) {
  const user = await this.currentUser(id);

  if (user.id === payload.id || payload.userType === 'admin'){
    await this.prisma.user.delete({where: {id,}});
    return {
      message: 'Kullanıcı silindi',
    };
  }

  throw new ForbiddenException('Kullanıcıyı silemezsiniz');
}

async setProfileImage(userId: number, newProfileImage: string) {
  const user = await this.currentUser(userId);

  if (user.profileImage) {
    await this.removeProfileImage(userId);
  }

  return await this.prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      profileImage: newProfileImage,
    },
  });
}

async removeProfileImage(userId: number) {
  const user = await this.currentUser(userId);

  if (!user.profileImage) {
    throw new BadRequestException(
      'İlk önce fotoğraf yüklemeniz gerek.',
    );
  }

  const imagePath = join(
    process.cwd(),
    'images',
    'users',
    basename(user.profileImage),
  );

  if (existsSync(imagePath)) {
    await unlink(imagePath);
  }

  return await this.prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      profileImage: null,
    },
  });
}
}
