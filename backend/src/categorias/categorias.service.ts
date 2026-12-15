import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from './categoria.entity';
import { CreateCategoriaDto, UpdateCategoriaDto } from './dto/categoria.dto';

@Injectable()
export class CategoriasService {
  constructor(@InjectRepository(Categoria) private readonly repo: Repository<Categoria>) {}

  findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async create(dto: CreateCategoriaDto) {
    await this.validarNombreUnico(dto.nombre);
    return this.repo.save(this.repo.create({ ...dto, descripcion: dto.descripcion ?? null }));
  }

  async update(id: number, dto: UpdateCategoriaDto) {
    const c = await this.get(id);
    if (dto.nombre !== undefined) await this.validarNombreUnico(dto.nombre, id);
    return this.repo.save(Object.assign(c, dto));
  }

  /** Eliminación lógica */
  async baja(id: number) {
    const c = await this.get(id);
    c.activo = false;
    return this.repo.save(c);
  }

  async reactivar(id: number) {
    const c = await this.get(id);
    c.activo = true;
    return this.repo.save(c);
  }

  private async get(id: number) {
    const c = await this.repo.findOneBy({ id });
    if (!c) throw new NotFoundException({ message: 'Categoría no encontrada' });
    return c;
  }

  private async validarNombreUnico(nombre: string, excluirId?: number) {
    const existe = await this.repo
      .createQueryBuilder('c')
      .where('LOWER(c.nombre) = LOWER(:nombre)', { nombre })
      .andWhere(excluirId ? 'c.id != :excluirId' : '1=1', { excluirId })
      .getOne();
    if (existe) {
      throw new ConflictException({
        message: 'Datos inválidos',
        errors: { nombre: 'Ya existe una categoría con ese nombre' },
      });
    }
  }
}
