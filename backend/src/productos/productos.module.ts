import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Categoria } from '../categorias/categoria.entity';
import { ProductosController } from './productos.controller';
import { ImagenesService } from './imagenes.service';
import { ProductosService } from './productos.service';
import { Producto } from './producto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Producto, Categoria])],
  controllers: [ProductosController],
  providers: [ProductosService, ImagenesService],
})
export class ProductosModule {}
