import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Acceso } from './acceso.entity';
import { AccesosController } from './accesos.controller';
import { AccesosService } from './accesos.service';

@Module({
  imports: [TypeOrmModule.forFeature([Acceso])],
  controllers: [AccesosController],
  providers: [AccesosService],
  exports: [AccesosService],
})
export class AccesosModule {}
