import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity';

const publico = ({ passwordHash, intentosFallidos, bloqueadoHasta, ...u }: Usuario) => u;

@Injectable()
export class UsuariosService {
  constructor(@InjectRepository(Usuario) private readonly repo: Repository<Usuario>) {}

  async findAll() {
    return (await this.repo.find({ order: { id: 'ASC' } })).map(publico);
  }

  /** Habilita o deshabilita (eliminación lógica) a un usuario. */
  async toggle(id: number, actualId: number) {
    if (id === actualId) throw new BadRequestException({ message: 'No puede deshabilitar su propia cuenta' });
    const u = await this.repo.findOneBy({ id });
    if (!u) throw new NotFoundException({ message: 'Usuario no encontrado' });
    u.activo = !u.activo;
    return publico(await this.repo.save(u));
  }
}
