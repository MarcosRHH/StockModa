import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import { Match, PasswordNoDebil } from '../../common/validators';

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Correo electrónico inválido' })
  @IsNotEmpty({ message: 'Ingrese su correo' })
  @IsString({ message: 'Ingrese su correo' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;
}

export class ResetPasswordDto {
  /** Token recibido en el enlace de recuperación */
  @Matches(/^[a-f0-9]{64}$/, { message: 'El enlace es inválido o ha expirado' })
  @IsNotEmpty({ message: 'El enlace es inválido o ha expirado' })
  @IsString({ message: 'El enlace es inválido o ha expirado' })
  token: string;

  @PasswordNoDebil()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @IsString({ message: 'La contraseña es obligatoria' })
  password: string;

  @Match('password', { message: 'Las contraseñas no coinciden' })
  @IsNotEmpty({ message: 'Confirme la contraseña' })
  @IsString({ message: 'Confirme la contraseña' })
  confirmar: string;
}
