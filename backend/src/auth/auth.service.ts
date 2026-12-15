import {
  BadRequestException, ConflictException, HttpException, HttpStatus, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { MoreThan, Repository } from 'typeorm';
import { AccesosService } from '../accesos/accesos.service';
import { UsuarioToken } from '../common/auth';
import { ContextoPeticion } from '../common/request';
import { MailService } from '../mail/mail.service';
import { Usuario } from '../usuarios/usuario.entity';
import { CaptchaService } from './captcha.service';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/recovery.dto';
import { RegisterDto } from './dto/register.dto';

export const MAX_INTENTOS = 3;
export const BLOQUEO_SEGUNDOS = Number(process.env.BLOQUEO_SEGUNDOS || 30); // en producción: varios minutos
const RESET_MINUTOS = 15;
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario) private readonly repo: Repository<Usuario>,
    private readonly jwt: JwtService,
    private readonly captcha: CaptchaService,
    private readonly accesos: AccesosService,
    private readonly mail: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const errors: Record<string, string> = {};
    if (await this.repo.findOneBy({ usuario: dto.usuario })) errors.usuario = 'Ese usuario ya existe';
    if (await this.repo.findOneBy({ email: dto.email })) errors.email = 'Ese correo ya está registrado';
    if (Object.keys(errors).length) throw new ConflictException({ message: 'Datos inválidos', errors });

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const u = await this.repo.save(
      this.repo.create({ nombre: dto.nombre, usuario: dto.usuario, email: dto.email, passwordHash, rol: 'vendedor' }),
    );
    return { id: u.id, nombre: u.nombre, usuario: u.usuario, rol: u.rol };
  }

  async login(dto: LoginDto, ctx: ContextoPeticion) {
    if (!this.captcha.validar(dto.captchaId, dto.captchaRespuesta)) {
      throw new BadRequestException({
        message: 'Datos inválidos',
        errors: { captchaRespuesta: 'CAPTCHA incorrecto o expirado' },
      });
    }

    const u = await this.repo.findOneBy({ usuario: dto.usuario });
    if (!u || !u.activo) throw new UnauthorizedException({ message: 'Credenciales incorrectas' });

    if (u.bloqueadoHasta && u.bloqueadoHasta.getTime() > Date.now()) throw this.bloqueo(u.bloqueadoHasta);

    if (!(await bcrypt.compare(dto.password, u.passwordHash))) {
      u.intentosFallidos += 1;
      if (u.intentosFallidos >= MAX_INTENTOS) {
        u.intentosFallidos = 0;
        u.bloqueadoHasta = new Date(Date.now() + BLOQUEO_SEGUNDOS * 1000);
        await this.repo.save(u);
        throw this.bloqueo(u.bloqueadoHasta);
      }
      await this.repo.save(u);
      throw new UnauthorizedException({
        message: `Credenciales incorrectas. Intento ${u.intentosFallidos} de ${MAX_INTENTOS}`,
      });
    }

    u.intentosFallidos = 0;
    u.bloqueadoHasta = null;
    await this.repo.save(u);
    await this.accesos.registrar(u, 'ingreso', ctx);

    const payload: UsuarioToken = { sub: u.id, usuario: u.usuario, nombre: u.nombre, rol: u.rol };
    return {
      token: this.jwt.sign(payload),
      user: { id: u.id, nombre: u.nombre, usuario: u.usuario, rol: u.rol },
    };
  }

  async logout(user: UsuarioToken, ctx: ContextoPeticion) {
    await this.accesos.registrar({ id: user.sub, usuario: user.usuario }, 'salida', ctx);
    return { message: 'Sesión cerrada' };
  }

  /** Genera un token de un solo uso (válido 15 min). Solo se guarda su hash. */
  async forgot(dto: ForgotPasswordDto) {
    const mensaje = 'Si el correo está registrado, recibirá un enlace para restablecer su contraseña';
    const u = await this.repo.findOneBy({ email: dto.email });
    if (!u || !u.activo) return { message: mensaje }; // misma respuesta: no revela si el correo existe

    const token = randomBytes(32).toString('hex');
    u.resetTokenHash = sha256(token);
    u.resetExpira = new Date(Date.now() + RESET_MINUTOS * 60 * 1000);
    await this.repo.save(u);

    const base = process.env.FRONTEND_URL || 'http://localhost:5173';
    const enlace = `${base}/restablecer?token=${token}`;
    await this.mail.enviar(
      u.email,
      'StockModa: restablecer contraseña',
      `Hola ${u.nombre}, use este enlace para crear una nueva contraseña (vence en ${RESET_MINUTOS} minutos):\n${enlace}`,
    );
    // Solo para desarrollo/demo sin SMTP: RESET_LINK_IN_RESPONSE=true
    return process.env.RESET_LINK_IN_RESPONSE === 'true' ? { message: mensaje, enlaceDemo: enlace } : { message: mensaje };
  }

  async reset(dto: ResetPasswordDto) {
    const u = await this.repo.findOneBy({ resetTokenHash: sha256(dto.token), resetExpira: MoreThan(new Date()) });
    if (!u) {
      throw new BadRequestException({ message: 'Datos inválidos', errors: { token: 'El enlace es inválido o ha expirado' } });
    }
    u.passwordHash = await bcrypt.hash(dto.password, 10);
    u.resetTokenHash = null;
    u.resetExpira = null;
    u.intentosFallidos = 0;
    u.bloqueadoHasta = null;
    await this.repo.save(u);
    return { message: 'Contraseña actualizada. Ya puede iniciar sesión' };
  }

  private bloqueo(hasta: Date) {
    const segundosRestantes = Math.max(1, Math.ceil((hasta.getTime() - Date.now()) / 1000));
    return new HttpException(
      { message: `Demasiados intentos fallidos. Acceso bloqueado por ${segundosRestantes} s`, segundosRestantes },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
