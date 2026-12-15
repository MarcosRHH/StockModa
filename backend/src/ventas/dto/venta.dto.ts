import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { Trim } from '../../common/validators';

export class CreateVentaDto {
  @Min(1, { message: 'Seleccione un producto' })
  @IsInt({ message: 'Seleccione un producto' })
  @Type(() => Number)
  productoId: number;

  @Min(1, { message: 'Cantidad mínima: 1' })
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Type(() => Number)
  cantidad: number;

  @MaxLength(60, { message: 'Máximo 60 caracteres' })
  @IsString({ message: 'Cliente inválido' })
  @IsOptional()
  @Trim()
  cliente?: string;
}
