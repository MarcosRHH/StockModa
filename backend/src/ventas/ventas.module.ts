import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Producto } from '../productos/producto.entity';
import { VentasController } from './ventas.controller';
import { VentasService } from './ventas.service';
import { Venta } from './venta.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Venta, Producto])],
  controllers: [VentasController],
  providers: [VentasService],
})
export class VentasModule {}
