import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiProduces, ApiTags } from '@nestjs/swagger';
import { IsOptional, Matches } from 'class-validator';
import type { Response } from 'express';
import { JwtAuthGuard, RolesGuard } from '../common/auth';
import { ReportesService } from './reportes.service';

class VentasReporteQueryDto {
  /** Fecha inicial (YYYY-MM-DD) */
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use el formato AAAA-MM-DD' })
  @IsOptional()
  desde?: string;

  /** Fecha final (YYYY-MM-DD) */
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use el formato AAAA-MM-DD' })
  @IsOptional()
  hasta?: string;
}

@ApiTags('Reportes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly service: ReportesService) {}

  private enviar(res: Response, nombre: string, doc: PDFKit.PDFDocument) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
    doc.pipe(res);
    doc.end();
  }

  /** Reporte PDF del stock actual con gráfico por categoría */
  @Get('stock')
  @ApiProduces('application/pdf')
  async stock(@Res() res: Response) {
    this.enviar(res, 'reporte-stock.pdf', await this.service.stock());
  }

  /** Reporte PDF de ventas (opcional: desde / hasta) */
  @Get('ventas')
  @ApiProduces('application/pdf')
  async ventas(@Query() q: VentasReporteQueryDto, @Res() res: Response) {
    this.enviar(res, 'reporte-ventas.pdf', await this.service.ventasPeriodo(q.desde, q.hasta));
  }
}
