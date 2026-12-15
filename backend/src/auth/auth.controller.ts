import { Body, Controller, Get, Header, HttpCode, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/auth';
import { evaluarPassword } from '../common/password-strength';
import { contextoDe } from '../common/request';
import { AuthService } from './auth.service';
import { CaptchaService } from './captcha.service';
import { LoginDto } from './dto/login.dto';
import { PasswordStrengthDto } from './dto/password-strength.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/recovery.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly captcha: CaptchaService) {}

  /** Genera un CAPTCHA de texto (imagen SVG) de un solo uso */
  @Get('captcha')
  getCaptcha() {
    return this.captcha.generar();
  }

  /** Imagen SVG del CAPTCHA (para verla en el navegador, por ejemplo al probar con Swagger) */
  @Get('captcha/:id/imagen')
  @Header('Content-Type', 'image/svg+xml')
  @Header('Cache-Control', 'no-store')
  imagenCaptcha(@Param('id') id: string) {
    const svg = this.captcha.imagen(id);
    if (!svg) throw new NotFoundException({ message: 'CAPTCHA no encontrado o vencido' });
    return svg;
  }

  /** Indica si una contraseña es débil, intermedia o fuerte */
  @Post('password-strength')
  @HttpCode(200)
  strength(@Body() dto: PasswordStrengthDto) {
    return { nivel: evaluarPassword(dto.password).nivel };
  }

  /** Registra un nuevo usuario (rol vendedor). La contraseña se guarda con hash bcrypt */
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  /** Inicia sesión: valida CAPTCHA, credenciales, bloqueo tras 3 intentos y registra el ingreso en el log */
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto, @Req() req: any) {
    return this.auth.login(dto, contextoDe(req));
  }

  /** Cierra sesión y registra la salida en el log de accesos */
  @Post('logout')
  @HttpCode(200)
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  logout(@Req() req: any) {
    return this.auth.logout(req.user, contextoDe(req));
  }

  /** Olvidé mi contraseña: envía un enlace temporal (15 min) al correo */
  @Post('forgot-password')
  @HttpCode(200)
  forgot(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgot(dto);
  }

  /** Define una nueva contraseña usando el token del enlace */
  @Post('reset-password')
  @HttpCode(200)
  reset(@Body() dto: ResetPasswordDto) {
    return this.auth.reset(dto);
  }
}
