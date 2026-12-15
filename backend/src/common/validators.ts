import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';
import { Transform } from 'class-transformer';
import { evaluarPassword } from './password-strength';

/** La contraseña debe ser al menos de nivel "intermedia". */
export function PasswordNoDebil(options?: ValidationOptions) {
  return (object: object, propertyName: string) =>
    registerDecorator({
      name: 'passwordNoDebil',
      target: object.constructor,
      propertyName,
      options,
      validator: {
        validate: (value: any) => {
          if (typeof value !== 'string') return false;
          const { nivel } = evaluarPassword(value);
          return nivel === 'intermedia' || nivel === 'fuerte';
        },
        defaultMessage: () =>
          'La contraseña es débil: use 8+ caracteres con mayúsculas, minúsculas, números y símbolos',
      },
    });
}

/** El valor debe coincidir con otra propiedad del mismo DTO. */
export function Match(property: string, options?: ValidationOptions) {
  return (object: object, propertyName: string) =>
    registerDecorator({
      name: 'match',
      target: object.constructor,
      propertyName,
      constraints: [property],
      options,
      validator: {
        validate: (value: any, args: ValidationArguments) =>
          value === (args.object as any)[args.constraints[0]],
        defaultMessage: () => 'Los valores no coinciden',
      },
    });
}

/** Elimina espacios al inicio y al final de textos. */
export const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

/** Quita espacios y convierte a mayúsculas (SKU). */
export const Mayusculas = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value));
