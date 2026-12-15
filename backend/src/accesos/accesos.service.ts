import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContextoPeticion } from '../common/request';
import { Acceso } from './acceso.entity';

@Injectable()
export class AccesosService {
  constructor(@InjectRepository(Acceso) private readonly repo: Repository<Acceso>) {}

  registrar(u: { id: number; usuario: string }, evento: 'ingreso' | 'salida', ctx: ContextoPeticion) {
    return this.repo.save(
      this.repo.create({ usuarioId: u.id, usuario: u.usuario, evento, ip: ctx.ip, navegador: ctx.navegador }),
    );
  }

  listar(limite = 200) {
    return this.repo.find({ order: { id: 'DESC' }, take: limite });
  }
}
