import { IsString } from 'class-validator';

export class PasswordStrengthDto {
  @IsString({ message: 'Contraseña inválida' })
  password: string;
}
