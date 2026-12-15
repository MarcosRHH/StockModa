import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('accesos')
export class Acceso {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'integer', nullable: true }) usuarioId: number | null;
  @Column() usuario: string;
  @Column({ type: 'varchar' }) evento: 'ingreso' | 'salida';
  @Column({ type: 'varchar' }) ip: string;
  @Column({ type: 'varchar' }) navegador: string;
  @CreateDateColumn({ type: 'timestamptz' }) fecha: Date;
}
