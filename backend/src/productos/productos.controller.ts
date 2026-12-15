import {
  BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UploadedFile,
  UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RolesGuard } from '../common/auth';
import { CreateProductoDto, UpdateProductoDto } from './dto/producto.dto';
import { imagenMulterOptions } from './imagen.config';
import { ProductosService } from './productos.service';

@ApiTags('Productos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('productos')
export class ProductosController {
  constructor(private readonly service: ProductosService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Post()
  create(@Body() dto: CreateProductoDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductoDto) {
    return this.service.update(id, dto);
  }

  /** Eliminación lógica: marca el producto como inactivo (no borra el registro) */
  @Delete(':id')
  baja(@Param('id', ParseIntPipe) id: number) {
    return this.service.baja(id);
  }

  @Patch(':id/reactivar')
  reactivar(@Param('id', ParseIntPipe) id: number) {
    return this.service.reactivar(id);
  }

  /** Sube la foto del producto (multipart/form-data, campo "imagen"; JPG, PNG o WEBP, máx. 2 MB) */
  @Post(':id/imagen')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { imagen: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('imagen', imagenMulterOptions))
  subirImagen(@Param('id', ParseIntPipe) id: number, @UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException({ message: 'Datos inválidos', errors: { imagen: 'Seleccione una imagen' } });
    }
    return this.service.setImagen(id, file);
  }

  /** Quita la foto del producto */
  @Delete(':id/imagen')
  quitarImagen(@Param('id', ParseIntPipe) id: number) {
    return this.service.quitarImagen(id);
  }
}
