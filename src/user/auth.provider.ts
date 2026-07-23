import { BadGatewayException, BadRequestException, Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "src/prisma/prisma.service";
import * as bcrypt from 'bcrypt';
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { JWTPaylodType } from "src/utils/types";
import { MailService } from "src/mail/mail.service";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class AuthProvider {
    constructor(private readonly jwtService:JwtService,
        private readonly prisma:PrismaService,
        private readonly mailService:MailService,
        private readonly config:ConfigService
    ){}

    async register(dto: RegisterDto) {
        const {username, email ,password } = dto;
    
        const  user = await this.prisma.user.findUnique({where:{email}});
    
        if(user) throw new BadGatewayException("bu email bir kullanıcıya ait");
    
        const hashPassword = await this.hashPassword(password);
    
        const newUser = await this.prisma.user.create({data:{
          username,
          email,
          password:hashPassword
        },
        select:{
          id:true,
          username:true,
          email:true,
          userType:true,
          verificationToken:true
        }
        });
    
        const verifyLink = await this.generateVerifyEmailLink(
          newUser.id,
          newUser.verificationToken!,
        );

        await this.mailService.sendVerifyEmailTemplate(newUser.email,verifyLink)


        const payload = {id:newUser.id , userType:newUser.userType};
        const token = await this.generateJWT(payload);
    
        return {
          message: 'Kayit basarili. Lutfen e-posta adresinizi dogrulayin.',
          token
        };
      }


      async login(dto: LoginDto) {
        const { email, password } = dto;
      
        const user = await this.prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            username: true,
            email:true,
            userType: true,
            password: true,
          },
        });
      
        if (!user) {
          throw new BadRequestException('Kullanıcı bulunamadı');
        }
      
        const comparePassword = await bcrypt.compare(
          password,
          user.password,
        );
      
        if (!comparePassword) {
          throw new BadRequestException('Şifre hatalıdır');
        }
      
        const payload = {
          id: user.id,
          userType: user.userType,
        };
      
        const token = await this.generateJWT(payload);
      
        const { password: _, ...safeUser } = user;

        await this.mailService.sendLoginEmail(user.email);
      
        return {
          user: safeUser,
          token,
        };
      }


    async hashPassword(password: string): Promise<string> {
        const salt = await bcrypt.genSalt(10);
        return bcrypt.hash(password, salt);
    }

    private generateJWT(payload: JWTPaylodType): Promise<string>{
     return this.jwtService.signAsync(payload);
    }

    private generateVerifyEmailLink(userId: number, verificationToken: string) {
    return `${this.config.get<string>('DOMAIN')}/api/users/verify-email/${userId}/${verificationToken}`;
  }
}