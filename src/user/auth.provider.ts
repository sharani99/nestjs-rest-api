import {
  BadGatewayException,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JWTPaylodType } from 'src/utils/types';
import { MailService } from 'src/mail/mail.service';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'node:crypto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Injectable()
export class AuthProvider {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const { username, email, password } = dto;

    const user = await this.prisma.user.findUnique({ where: { email } });

    if (user) throw new BadGatewayException('bu email bir kullanıcıya ait');

    const hashPassword = await this.hashPassword(password);

    const newUser = await this.prisma.user.create({
      data: {
        username,
        email,
        password: hashPassword,
        verificationToken: randomBytes(32).toString('hex'),
      },
      select: {
        id: true,
        username: true,
        email: true,
        userType: true,
        verificationToken: true,
      },
    });

    const verifyLink = this.generateVerifyEmailLink(
      newUser.id,
      newUser.verificationToken!,
    );

    await this.mailService.sendVerifyEmailTemplate(newUser.email, verifyLink);

    const payload = { id: newUser.id, userType: newUser.userType };
    const token = await this.generateJWT(payload);

    return {
      message: 'Kayit basarili. Lutfen e-posta adresinizi dogrulayin.',
      token,
    };
  }

  async login(dto: LoginDto) {
    const { email, password } = dto;

    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        username: true,
        email: true,
        userType: true,
        password: true,
        isAccountVerified: true,
      },
    });

    if (!user) {
      throw new BadRequestException('Kullanıcı bulunamadı');
    }

    const comparePassword = await bcrypt.compare(password, user.password);

    if (!comparePassword) {
      throw new BadRequestException('Şifre hatalıdır');
    }

    if (!user.isAccountVerified) {
      throw new BadRequestException(
        'Giriş yapmadan önce e-posta adresinizi doğrulayın',
      );
    }

    const payload = {
      id: user.id,
      userType: user.userType,
    };

    const token = await this.generateJWT(payload);

    const safeUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      userType: user.userType,
    };

    await this.mailService.sendLoginEmail(user.email);

    return {
      user: safeUser,
      token,
    };
  }

  async sendResetPasswordLink(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('Kullanici bulunamadi.');
    }

    const resetPasswordToken = randomBytes(32).toString('hex');

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken,
      },
    });

    const resetPasswordLink = `${this.config.get<string>(
      'CLIENT_DOMAIN',
    )}/reset-password/${user.id}/${resetPasswordToken}`;

    await this.mailService.sendResetPasswordTemplate(email, resetPasswordLink);

    return {
      message: 'Sifre sifirlama baglantisi e-posta adresinize gonderildi.',
    };
  }

  async getResetPasswordLink(userId: number, resetPasswordToken: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user || user.resetPasswordToken !== resetPasswordToken) {
      throw new BadRequestException('Gecersiz baglanti.');
    }

    return {
      message: 'Gecerli baglanti.',
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const { userId, resetPasswordToken, newPassword } = dto;

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user || user.resetPasswordToken !== resetPasswordToken) {
      throw new BadRequestException('Geçersiz bağlantı.');
    }

    const hashedPassword = await this.hashPassword(newPassword);

    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
      },
    });

    return {
      message:
        'Şifre başarıyla sıfırlandı. Artık yeni şifrenizle giriş yapabilirsiniz.',
    };
  }

  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  private generateJWT(payload: JWTPaylodType): Promise<string> {
    return this.jwtService.signAsync(payload);
  }

  private generateVerifyEmailLink(userId: number, verificationToken: string) {
    return `${this.config.get<string>('DOMAIN')}/api/users/verify-email/${userId}/${verificationToken}`;
  }
}
