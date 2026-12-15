import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Categoria } from '../categorias/categoria.entity';

@Entity('productos')
export class Producto {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) sku: string;
  @Column() nombre: string;
  @Column() categoriaId: number;
  @ManyToOne(() => Categoria, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categoriaId' })
  categoria?: Categoria;
  @Column() talla: string;
  @Column() color: string;
  @Column({ type: 'float' }) precio: number;
  @Column({ type: 'integer' }) stock: number;
  /** URL pública (https) de la foto guardada en Cloudinary */
  @Column({ type: 'varchar', nullable: true }) imagen: string | null;
  /** Identificador de la foto en Cloudinary (sirve para borrarla o reemplazarla) */
  @Column({ type: 'varchar', nullable: true }) imagenPublicId: string | null;
  /** Eliminación lógica: false = dado de baja */
  @Column({ default: true }) activo: boolean;
}
