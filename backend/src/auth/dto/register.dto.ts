import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { Match, PasswordNoDebil, Trim } from '../../common/validators';

export class RegisterDto {
  /** Nombre completo del usuario */
  @MaxLength(60, { message: 'Máximo 60 caracteres' })
  @MinLength(3, { message: 'Mínimo 3 caracteres' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @IsString({ message: 'El nombre es obligatorio' })
  @Trim()
  nombre: string;

  /** Nombre de usuario para iniciar sesión */
  @Matches(/^[a-zA-Z0-9_]{4,20}$/, { message: '4 a 20 caracteres (letras, números y _)' })
  @IsNotEmpty({ message: 'El usuario es obligatorio' })
  @IsString({ message: 'El usuario es obligatorio' })
  @Trim()
  usuario: string;

  /** Correo para recuperar la contraseña */
  @MaxLength(100, { message: 'Máximo 100 caracteres' })
  @IsEmail({}, { message: 'Correo electrónico inválido' })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  @IsString({ message: 'El correo es obligatorio' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;

  /** Debe ser de nivel intermedio o fuerte */
  @PasswordNoDebil()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @IsString({ message: 'La contraseña es obligatoria' })
  password: string;

  @Match('password', { message: 'Las contraseñas no coinciden' })
  @IsNotEmpty({ message: 'Confirme la contraseña' })
  @IsString({ message: 'Confirme la contraseña' })
  confirmar: string;
}
