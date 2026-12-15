import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from '../categorias/categoria.entity';
import { CreateProductoDto, UpdateProductoDto } from './dto/producto.dto';
import { esImagenReal } from './imagen.config';
import { ImagenesService } from './imagenes.service';
import { Producto } from './producto.entity';

const invalido = (errors: Record<string, string>) => ({ message: 'Datos inválidos', errors });

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Producto) private readonly repo: Repository<Producto>,
    @InjectRepository(Categoria) private readonly categorias: Repository<Categoria>,
    private readonly imagenes: ImagenesService,
  ) {}

  findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async create(dto: CreateProductoDto) {
    await this.validarNegocio(dto);
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, dto: UpdateProductoDto) {
    const p = await this.get(id);
    await this.validarNegocio(dto, id);
    return this.repo.save(Object.assign(p, dto));
  }

  /** Eliminación lógica */
  async baja(id: number) {
    const p = await this.get(id);
    p.activo = false;
    return this.repo.save(p);
  }

  async reactivar(id: number) {
    const p = await this.get(id);
    p.activo = true;
    return this.repo.save(p);
  }

  /** Multer deja la foto en memoria; aquí se valida y se sube a Cloudinary. Reemplaza la anterior. */
  async setImagen(id: number, file: Express.Multer.File) {
    const p = await this.repo.findOneBy({ id });
    if (!p) throw new NotFoundException({ message: 'Producto no encontrado' });
    if (!esImagenReal(file.buffer)) {
      throw new BadRequestException(invalido({ imagen: 'El archivo no es una imagen válida' }));
    }
    const subida = await this.imagenes.subir(file.buffer);
    const anterior = p.imagenPublicId;
    p.imagen = subida.url;
    p.imagenPublicId = subida.publicId;
    let guardado: Producto;
    try {
      guardado = await this.repo.save(p);
    } catch (e) {
      await this.imagenes.borrar(subida.publicId); // no dejar una foto huérfana en Cloudinary
      throw e;
    }
    await this.imagenes.borrar(anterior);
    return guardado;
  }

  async quitarImagen(id: number) {
    const p = await this.get(id);
    const anterior = p.imagenPublicId;
    p.imagen = null;
    p.imagenPublicId = null;
    const guardado = await this.repo.save(p);
    await this.imagenes.borrar(anterior);
    return guardado;
  }

  private async get(id: number) {
    const p = await this.repo.findOneBy({ id });
    if (!p) throw new NotFoundException({ message: 'Producto no encontrado' });
    return p;
  }

  /** Validaciones que requieren consultar la base de datos. */
  private async validarNegocio(dto: Partial<CreateProductoDto>, excluirId?: number) {
    if (dto.sku !== undefined) {
      const existe = await this.repo.findOneBy({ sku: dto.sku });
      if (existe && existe.id !== excluirId) {
        throw new ConflictException(invalido({ sku: 'Ya existe un producto con ese SKU' }));
      }
    }
    if (dto.categoriaId !== undefined) {
      const cat = await this.categorias.findOneBy({ id: dto.categoriaId });
      if (!cat || !cat.activo) {
        throw new BadRequestException(invalido({ categoriaId: 'La categoría no existe o está dada de baja' }));
      }
    }
  }
}
