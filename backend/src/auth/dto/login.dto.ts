import { IsNotEmpty, IsString, Matches } from 'class-validator';
import { Trim } from '../../common/validators';

export class LoginDto {
  @IsNotEmpty({ message: 'Ingrese su usuario' })
  @IsString({ message: 'Ingrese su usuario' })
  @Trim()
  usuario: string;

  @IsNotEmpty({ message: 'Ingrese su contraseña' })
  @IsString({ message: 'Ingrese su contraseña' })
  password: string;

  /** Identificador del CAPTCHA obtenido en GET /auth/captcha */
  @IsNotEmpty({ message: 'CAPTCHA requerido' })
  @IsString({ message: 'CAPTCHA requerido' })
  captchaId: string;

  /** Texto que se ve en la imagen del CAPTCHA */
  @Matches(/^[a-zA-Z0-9]{4,6}$/, { message: 'Escriba los 5 caracteres de la imagen' })
  @IsNotEmpty({ message: 'Resuelva el CAPTCHA' })
  @IsString({ message: 'Resuelva el CAPTCHA' })
  @Trim()
  captchaRespuesta: string;
}
