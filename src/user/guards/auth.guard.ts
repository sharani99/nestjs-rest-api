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
import { UserService } from '../user.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly userService: UserService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req: Request = context.switchToHttp().getRequest();

    const authHeader = req.headers.authorization;
    if (!authHeader) throw new UnauthorizedException('Token bulunamadı');

    const [type, token] = authHeader.split(' ');

    if (token && type.toLowerCase() === 'bearer') {
      try {
        const payload: JWTPaylodType = await this.jwtService.verifyAsync(
          token,
          {
            secret: this.config.get<string>('JWT_SECRET'),
          },
        );

        const user = await this.userService.currentUser(payload.id);
        if (!user.isAccountVerified) {
          throw new UnauthorizedException(
            'E-posta adresinizi doğrulamanız gerekiyor',
          );
        }

        req['user'] = payload;
      } catch {
        throw new UnauthorizedException('Geçersiz veya süresi dolmuş token');
      }
    } else {
      throw new UnauthorizedException('Geçersiz token tipi');
    }
    return true;
  }
}
