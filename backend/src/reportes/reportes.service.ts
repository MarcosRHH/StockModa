import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import PDFDocument from 'pdfkit';
import { Between, Repository } from 'typeorm';
import { Categoria } from '../categorias/categoria.entity';
import { Producto } from '../productos/producto.entity';
import { Venta } from '../ventas/venta.entity';

type Col = { titulo: string; ancho: number; der?: boolean };
const MORADO = '#6d4aff';
const bs = (n: number) => `Bs ${n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Producto) private readonly productos: Repository<Producto>,
    @InjectRepository(Categoria) private readonly categorias: Repository<Categoria>,
    @InjectRepository(Venta) private readonly ventas: Repository<Venta>,
  ) {}

  /** Reporte de stock actual: tabla, valor total y gráfico de barras por categoría. */
  async stock() {
    const [prods, cats] = await Promise.all([
      this.productos.find({ where: { activo: true }, order: { id: 'ASC' } }),
      this.categorias.find(),
    ]);
    const nombreCat = (id: number) => cats.find((c) => c.id === id)?.nombre ?? '-';

    const doc = this.nuevoDoc('Reporte de stock actual');
    const cols: Col[] = [
      { titulo: 'SKU', ancho: 95 }, { titulo: 'Producto', ancho: 130 }, { titulo: 'Categoría', ancho: 70 },
      { titulo: 'Talla', ancho: 35 }, { titulo: 'Color', ancho: 50 }, { titulo: 'Precio', ancho: 50, der: true },
      { titulo: 'Stock', ancho: 33, der: true }, { titulo: 'Valor', ancho: 60, der: true },
    ];
    this.tabla(doc, cols, prods.map((p) => [
      p.sku, p.nombre, nombreCat(p.categoriaId), p.talla, p.color, p.precio.toFixed(2), String(p.stock), (p.precio * p.stock).toFixed(2),
    ]));

    const valor = prods.reduce((s, p) => s + p.precio * p.stock, 0);
    const unidades = prods.reduce((s, p) => s + p.stock, 0);
    doc.moveDown().font('Helvetica-Bold').fontSize(10)
      .text(`Productos activos: ${prods.length}    Unidades: ${unidades}    Valor del inventario: ${bs(valor)}`);

    // Gráfico de barras: stock por categoría
    const datos = cats.filter((c) => c.activo).map((c) => ({
      etiqueta: c.nombre,
      valor: prods.filter((p) => p.categoriaId === c.id).reduce((s, p) => s + p.stock, 0),
    }));
    this.graficoBarras(doc, 'Stock por categoría (unidades)', datos);
    return doc;
  }

  /** Reporte de ventas, opcionalmente entre dos fechas (YYYY-MM-DD). */
  async ventasPeriodo(desde?: string, hasta?: string) {
    if (desde && hasta && desde > hasta) {
      throw new BadRequestException({ message: 'Datos inválidos', errors: { hasta: 'Debe ser posterior o igual a "desde"' } });
    }
    const where = desde || hasta ? { fecha: Between(desde ?? '0000-01-01', hasta ?? '9999-12-31') } : {};
    const [filas, prods] = await Promise.all([
      this.ventas.find({ where, order: { id: 'ASC' } }),
      this.productos.find(),
    ]);
    const nombreProd = (id: number) => prods.find((p) => p.id === id)?.nombre ?? '-';

    const rango = desde || hasta ? `Periodo: ${desde ?? 'inicio'} a ${hasta ?? 'hoy'}` : 'Todas las ventas';
    const doc = this.nuevoDoc('Reporte de ventas', rango);
    const cols: Col[] = [
      { titulo: '#', ancho: 28 }, { titulo: 'Fecha', ancho: 62 }, { titulo: 'Cliente', ancho: 110 },
      { titulo: 'Producto', ancho: 140 }, { titulo: 'Cant.', ancho: 35, der: true },
      { titulo: 'Total', ancho: 60, der: true }, { titulo: 'Vendedor', ancho: 90 },
    ];
    this.tabla(doc, cols, filas.map((v) => [
      String(v.id), v.fecha, v.cliente, nombreProd(v.productoId), String(v.cantidad), v.total.toFixed(2), v.vendedor,
    ]));
    const total = filas.reduce((s, v) => s + v.total, 0);
    doc.moveDown().font('Helvetica-Bold').fontSize(10).text(`Ventas: ${filas.length}    Total vendido: ${bs(total)}`);
    return doc;
  }

  // ---------- utilidades de dibujo ----------
  private nuevoDoc(titulo: string, subtitulo?: string) {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    doc.font('Helvetica-Bold').fontSize(18).fillColor(MORADO).text('StockModa');
    doc.fontSize(14).fillColor('#1f2340').text(titulo);
    doc.font('Helvetica').fontSize(9).fillColor('#6b7088')
      .text(`${subtitulo ? subtitulo + ' · ' : ''}Generado: ${new Date().toLocaleString('es-BO')}`);
    doc.moveDown(0.8).fillColor('#1f2340');
    return doc;
  }

  private tabla(doc: PDFKit.PDFDocument, cols: Col[], filas: string[][]) {
    const x0 = doc.page.margins.left;
    const fila = (celdas: string[], negrita: boolean, fondo?: string) => {
      const y = doc.y;
      if (fondo) doc.rect(x0, y - 2, cols.reduce((s, c) => s + c.ancho, 0), 15).fill(fondo);
      doc.fillColor(fondo ? '#ffffff' : '#1f2340').font(negrita ? 'Helvetica-Bold' : 'Helvetica').fontSize(8);
      let x = x0;
      celdas.forEach((t, i) => {
        doc.text(t, x + 2, y, { width: cols[i].ancho - 4, align: cols[i].der ? 'right' : 'left', lineBreak: false, ellipsis: true });
        x += cols[i].ancho;
      });
      doc.y = y + 15;
    };
    const encabezado = () => fila(cols.map((c) => c.titulo), true, MORADO);
    encabezado();
    filas.forEach((f, i) => {
      if (doc.y > doc.page.height - 70) { doc.addPage(); encabezado(); }
      if (i % 2 === 0) doc.rect(x0, doc.y - 2, cols.reduce((s, c) => s + c.ancho, 0), 15).fill('#f4f5fb');
      fila(f, false);
    });
    doc.x = x0; // volver al margen izquierdo para el texto que sigue
    doc.fillColor('#1f2340');
  }

  private graficoBarras(doc: PDFKit.PDFDocument, titulo: string, datos: { etiqueta: string; valor: number }[]) {
    const alto = 160;
    if (doc.y > doc.page.height - alto - 120) doc.addPage();
    doc.x = doc.page.margins.left;
    doc.moveDown(1.5).font('Helvetica-Bold').fontSize(11).fillColor('#1f2340').text(titulo);
    const x0 = doc.page.margins.left + 10;
    const base = doc.y + alto + 10;
    const max = Math.max(1, ...datos.map((d) => d.valor));
    const ancho = Math.min(60, (doc.page.width - 100) / Math.max(1, datos.length) - 10);
    datos.forEach((d, i) => {
      const h = (d.valor / max) * alto;
      const x = x0 + i * (ancho + 10);
      doc.rect(x, base - h, ancho, h).fill(MORADO);
      doc.fillColor('#1f2340').font('Helvetica-Bold').fontSize(8).text(String(d.valor), x, base - h - 11, { width: ancho, align: 'center' });
      doc.font('Helvetica').text(d.etiqueta, x - 5, base + 4, { width: ancho + 10, align: 'center' });
    });
    doc.moveTo(x0 - 4, base).lineTo(x0 + datos.length * (ancho + 10), base).strokeColor('#c9cbe0').stroke();
    doc.y = base + 24;
  }
}
