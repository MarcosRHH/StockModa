import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ventas')
export class Venta {
  @PrimaryGeneratedColumn() id: number;
  @Column() fecha: string; // YYYY-MM-DD
  @Column() cliente: string;
  @Column() productoId: number;
  @Column({ type: 'integer' }) cantidad: number;
  @Column({ type: 'float' }) total: number;
  @Column() vendedor: string;
}
