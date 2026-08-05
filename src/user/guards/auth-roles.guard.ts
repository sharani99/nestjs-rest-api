import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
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

    if (!roles?.length) {
      return true;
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

    let payload: JWTPaylodType;

    try {
      payload = await this.jwtService.verifyAsync<JWTPaylodType>(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Geçersiz veya süresi dolmuş token');
    }

    const user = await this.userService.currentUser(payload.id);

    if (!roles.includes(user.userType)) {
      throw new ForbiddenException('Bu işlem için yetkiniz bulunmuyor');
    }

    req['user'] = user;

    return true;
  }
}
