import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../common/validators';

export class CreateCategoriaDto {
  @MaxLength(40, { message: 'Máximo 40 caracteres' })
  @MinLength(3, { message: 'Mínimo 3 caracteres' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @IsString({ message: 'El nombre es obligatorio' })
  @Trim()
  nombre: string;

  @MaxLength(80, { message: 'Máximo 80 caracteres' })
  @IsString({ message: 'Descripción inválida' })
  @IsOptional()
  @Trim()
  descripcion?: string;
}

export class UpdateCategoriaDto extends PartialType(CreateCategoriaDto) {}
