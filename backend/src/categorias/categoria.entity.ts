import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) nombre: string;
  @Column({ type: 'varchar', nullable: true }) descripcion: string | null;
  /** Eliminación lógica: false = dada de baja */
  @Column({ default: true }) activo: boolean;
}
