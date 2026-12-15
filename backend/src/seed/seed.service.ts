import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Categoria } from '../categorias/categoria.entity';
import { Producto } from '../productos/producto.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Venta } from '../ventas/venta.entity';

/** Carga datos de ejemplo la primera vez que arranca con la base vacía. */
@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
    @InjectRepository(Categoria) private readonly categorias: Repository<Categoria>,
    @InjectRepository(Producto) private readonly productos: Repository<Producto>,
    @InjectRepository(Venta) private readonly ventas: Repository<Venta>,
  ) {}

  async onModuleInit() {
    if ((await this.usuarios.count()) === 0) {
      await this.usuarios.save([
        { nombre: 'Administrador', usuario: 'admin', email: 'admin@stockmoda.local', passwordHash: await bcrypt.hash('Admin#2026', 10), rol: 'admin' },
        { nombre: 'Vendedor Demo', usuario: 'vendedor', email: 'vendedor@stockmoda.local', passwordHash: await bcrypt.hash('Vende#2026', 10), rol: 'vendedor' },
      ]);
    }
    if ((await this.categorias.count()) === 0) {
      await this.categorias.save([
        { nombre: 'Camisetas', descripcion: 'Poleras y camisetas' },
        { nombre: 'Pantalones', descripcion: 'Jeans, joggers y vestir' },
        { nombre: 'Chaquetas', descripcion: 'Abrigos y chaquetas' },
        { nombre: 'Vestidos', descripcion: 'Vestidos casuales y de fiesta' },
        { nombre: 'Accesorios', descripcion: 'Gorras, bufandas, cinturones' },
      ]);
    }
    if ((await this.productos.count()) === 0) {
      const p = (sku, nombre, categoriaId, talla, color, precio, stock, activo = true) =>
        ({ sku, nombre, categoriaId, talla, color, precio, stock, activo, imagen: null });
      await this.productos.save([
        p('CAM-001-M-NEG', 'Camiseta básica algodón', 1, 'M', 'Negro', 80, 25),
        p('CAM-001-L-BLA', 'Camiseta básica algodón', 1, 'L', 'Blanco', 80, 3),
        p('PAN-010-32-AZU', 'Jean slim fit', 2, 'M', 'Azul', 220, 14),
        p('PAN-011-34-NEG', 'Jogger deportivo', 2, 'L', 'Negro', 150, 2),
        p('CHA-020-M-VER', 'Chaqueta rompevientos', 3, 'M', 'Verde', 310, 9),
        p('CHA-021-XL-GRI', 'Casaca de invierno', 3, 'XL', 'Gris', 480, 6),
        p('VES-030-S-ROJ', 'Vestido casual verano', 4, 'S', 'Rojo', 260, 8),
        p('ACC-040-UNI-NEG', 'Gorra clásica', 5, 'Única', 'Negro', 60, 30),
        p('ACC-041-UNI-GRI', 'Bufanda de lana', 5, 'Única', 'Gris', 90, 0, false),
      ]);
    }
    if ((await this.ventas.count()) === 0) {
      // Historial de ejemplo para el gráfico de ventas mensuales
      const v = (fecha, cliente, productoId, cantidad, precio, vendedor) =>
        ({ fecha, cliente, productoId, cantidad, total: precio * cantidad, vendedor });
      await this.ventas.save([
        v('2026-06-12', 'Cliente mostrador', 1, 10, 80, 'Vendedor Demo'),
        v('2026-06-25', 'Cliente mostrador', 3, 12, 220, 'Vendedor Demo'),
        v('2026-07-08', 'Ana Flores', 5, 8, 310, 'Administrador'),
        v('2026-07-21', 'Cliente mostrador', 8, 25, 60, 'Vendedor Demo'),
        v('2026-08-05', 'Luis Mamani', 6, 5, 480, 'Administrador'),
        v('2026-08-19', 'Cliente mostrador', 1, 15, 80, 'Vendedor Demo'),
        v('2026-09-10', 'María Quispe', 7, 14, 260, 'Vendedor Demo'),
        v('2026-09-27', 'Cliente mostrador', 3, 12, 220, 'Administrador'),
        v('2026-10-14', 'Cliente mostrador', 5, 12, 310, 'Vendedor Demo'),
        v('2026-10-30', 'Carla Rojas', 6, 8, 480, 'Administrador'),
        v('2026-11-15', 'Cliente mostrador', 1, 2, 80, 'Vendedor Demo'),
        v('2026-11-16', 'María Quispe', 3, 1, 220, 'Vendedor Demo'),
        v('2026-11-18', 'Cliente mostrador', 8, 3, 60, 'Administrador'),
      ]);
    }
  }
}
