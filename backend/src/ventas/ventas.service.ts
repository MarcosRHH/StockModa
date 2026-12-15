import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UsuarioToken } from '../common/auth';
import { Producto } from '../productos/producto.entity';
import { CreateVentaDto } from './dto/venta.dto';
import { Venta } from './venta.entity';

const invalido = (errors: Record<string, string>) => ({ message: 'Datos inválidos', errors });

@Injectable()
export class VentasService {
  constructor(
    @InjectRepository(Venta) private readonly repo: Repository<Venta>,
    @InjectDataSource() private readonly ds: DataSource,
  ) {}

  findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  /** Total vendido por mes (para el gráfico estadístico). */
  async mensuales() {
    const filas = await this.repo
      .createQueryBuilder('v')
      .select('substr(v.fecha, 1, 7)', 'mes')
      .addSelect('SUM(v.total)', 'total')
      .groupBy('mes')
      .orderBy('mes', 'ASC')
      .getRawMany<{ mes: string; total: number }>();
    return filas.map((f) => ({ mes: f.mes, total: Number(f.total) }));
  }

  /** Registra la venta y descuenta el stock en una sola transacción. */
  create(dto: CreateVentaDto, user: UsuarioToken) {
    return this.ds.transaction(async (m) => {
      const prod = await m.findOneBy(Producto, { id: dto.productoId });
      if (!prod || !prod.activo) {
        throw new BadRequestException(invalido({ productoId: 'El producto no existe o está dado de baja' }));
      }
      if (dto.cantidad > prod.stock) {
        throw new BadRequestException(invalido({ cantidad: `Stock disponible: ${prod.stock}` }));
      }
      prod.stock -= dto.cantidad;
      await m.save(prod);
      return m.save(
        m.create(Venta, {
          fecha: new Date().toLocaleDateString('en-CA'),
          cliente: dto.cliente || 'Cliente mostrador',
          productoId: prod.id,
          cantidad: dto.cantidad,
          total: Math.round(prod.precio * dto.cantidad * 100) / 100,
          vendedor: user.nombre,
        }),
      );
    });
  }
}
