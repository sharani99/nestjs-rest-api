import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { EjsAdapter } from '@nestjs-modules/mailer/adapters/ejs.adapter';
import { join } from 'path';

import { MailService } from './mail.service';

@Module({
  imports: [
    ConfigModule,
    MailerModule.forRootAsync({
      inject: [ConfigService],

      useFactory: (config: ConfigService) => {
        return {
        transport: {
          pool:true,
          host: config.get<string>('SMTP_HOST'),
          port: Number(config.get<string>('SMTP_PORT')) || 587,
          secure: false,

          auth: {
            user: config.get<string>('SMTP_USERNAME'),
            pass: config.get<string>('SMTP_PASSWORD'),
          },
        },

        defaults: {
          from: `"Uygulama" <${config.get<string>('SMTP_USERNAME')}>`,
        },

        template: {
          dir: join(process.cwd(), 'src','mail', 'templates'),
          adapter: new EjsAdapter({
            inlineCssEnabled: true,
          }),
        },
        }
      },
    }),
  ],

  providers: [MailService],

  exports: [MailService],
})
export class MailModule {}