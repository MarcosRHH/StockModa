import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { Rol } from '../common/auth';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn() id: number;
  @Column() nombre: string;
  @Column({ unique: true }) usuario: string;
  @Column({ type: 'varchar', unique: true, nullable: true }) email: string | null;
  @Column() passwordHash: string;
  @Column({ type: 'varchar', default: 'vendedor' }) rol: Rol;
  @Column({ default: true }) activo: boolean;
  @Column({ default: 0 }) intentosFallidos: number;
  @Column({ type: 'timestamptz', nullable: true }) bloqueadoHasta: Date | null;
  /** Recuperación de contraseña: solo se guarda el hash del token */
  @Column({ type: 'varchar', nullable: true }) resetTokenHash: string | null;
  @Column({ type: 'timestamptz', nullable: true }) resetExpira: Date | null;
}
