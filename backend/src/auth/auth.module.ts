import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccesosModule } from '../accesos/accesos.module';
import { MailService } from '../mail/mail.service';
import { Usuario } from '../usuarios/usuario.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CaptchaService } from './captcha.service';

@Module({
  imports: [TypeOrmModule.forFeature([Usuario]), AccesosModule],
  controllers: [AuthController],
  providers: [AuthService, CaptchaService, MailService],
})
export class AuthModule {}
