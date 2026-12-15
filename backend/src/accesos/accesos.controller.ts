import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { JwtAuthGuard, Roles, RolesGuard } from '../common/auth';
import { AccesosService } from './accesos.service';

class AccesosQueryDto {
  /** Cantidad de registros (1 a 500, por defecto 200) */
  @Max(500, { message: 'Máximo 500' })
  @Min(1, { message: 'Mínimo 1' })
  @IsInt({ message: 'Debe ser un número entero' })
  @IsOptional()
  @Type(() => Number)
  limite?: number;
}

@ApiTags('Log de accesos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('accesos')
export class AccesosController {
  constructor(private readonly service: AccesosService) {}

  /** Historial de ingresos y salidas (usuario, IP, evento, navegador, fecha y hora) */
  @Get()
  listar(@Query() q: AccesosQueryDto) {
    return this.service.listar(q.limite);
  }
}
