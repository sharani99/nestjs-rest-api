import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { JWTPaylodType } from 'src/utils/types';
import { Reflector } from '@nestjs/core';
import { UserType } from '@prisma/client';
import { UserService } from '../user.service';

@Injectable()
export class AuthRolesGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly reflector: Reflector,
    private readonly userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles = this.reflector.getAllAndOverride<UserType[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!roles || roles.length === 0) {
      return false;
    }

    const req: Request = context.switchToHttp().getRequest();
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Token bulunamadı');
    }

    const [type, token] = authHeader.split(' ');

    if (type?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException('Geçersiz token formatı');
    }

    try {
      const payload: JWTPaylodType = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const user = await this.userService.currentUser(payload.id);

      if (!user) {
        throw new UnauthorizedException('Kullanıcı bulunamadı veya silinmiş');
      }

      if (!user.isAccountVerified) {
        throw new UnauthorizedException(
          'E-posta adresinizi doğrulamanız gerekiyor',
        );
      }

      if (!roles.includes(user.userType)) {
        throw new UnauthorizedException('Bu işlem için yetkiniz bulunmuyor');
      }

      req['user'] = user;

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException('Geçersiz veya süresi dolmuş token');
    }
  }
}
