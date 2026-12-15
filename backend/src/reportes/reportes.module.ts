import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Categoria } from '../categorias/categoria.entity';
import { Producto } from '../productos/producto.entity';
import { Venta } from '../ventas/venta.entity';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Producto, Categoria, Venta])],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
