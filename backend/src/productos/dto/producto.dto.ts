import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn, IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, Matches, MaxLength, Min, MinLength,
} from 'class-validator';
import { Mayusculas, Trim } from '../../common/validators';

export const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'];

export class CreateProductoDto {
  /** Código único del producto/variante, ej. CAM-001-M-NEG */
  @Matches(/^[A-Z0-9-]{4,20}$/, { message: 'SKU de 4 a 20 caracteres (A-Z, 0-9 y guion)' })
  @IsNotEmpty({ message: 'El SKU es obligatorio' })
  @IsString({ message: 'El SKU es obligatorio' })
  @Mayusculas()
  sku: string;

  @MaxLength(80, { message: 'Máximo 80 caracteres' })
  @MinLength(3, { message: 'Mínimo 3 caracteres' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @IsString({ message: 'El nombre es obligatorio' })
  @Trim()
  nombre: string;

  @Min(1, { message: 'Seleccione una categoría' })
  @IsInt({ message: 'Seleccione una categoría' })
  @Type(() => Number)
  categoriaId: number;

  @IsIn(TALLAS, { message: 'Seleccione una talla válida' })
  talla: string;

  @MaxLength(30, { message: 'Máximo 30 caracteres' })
  @IsNotEmpty({ message: 'Ingrese un color' })
  @IsString({ message: 'Ingrese un color' })
  @Trim()
  color: string;

  /** Precio en bolivianos (Bs), mayor a 0 */
  @IsPositive({ message: 'Debe ser mayor a 0' })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Ingrese un precio válido (máximo 2 decimales)' })
  @Type(() => Number)
  precio: number;

  /** Unidades disponibles, entero mayor o igual a 0 */
  @Min(0, { message: 'Debe ser mayor o igual a 0' })
  @IsInt({ message: 'Debe ser un número entero' })
  @Type(() => Number)
  stock: number;
}

export class UpdateProductoDto extends PartialType(CreateProductoDto) {}
