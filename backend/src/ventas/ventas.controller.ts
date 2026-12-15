import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, RolesGuard } from '../common/auth';
import { CreateVentaDto } from './dto/venta.dto';
import { VentasService } from './ventas.service';

@ApiTags('Ventas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ventas')
export class VentasController {
  constructor(private readonly service: VentasService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  /** Total de ventas agrupado por mes */
  @Get('estadisticas')
  mensuales() {
    return this.service.mensuales();
  }

  /** Registra una venta y descuenta el stock del producto */
  @Post()
  create(@Body() dto: CreateVentaDto, @Req() req: any) {
    return this.service.create(dto, req.user);
  }
}
