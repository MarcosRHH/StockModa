import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Acceso } from './accesos/acceso.entity';
import { AccesosModule } from './accesos/accesos.module';
import { AuthModule } from './auth/auth.module';
import { Categoria } from './categorias/categoria.entity';
import { CategoriasModule } from './categorias/categorias.module';
import { Producto } from './productos/producto.entity';
import { ProductosModule } from './productos/productos.module';
import { ReportesModule } from './reportes/reportes.module';
import { SeedService } from './seed/seed.service';
import { Usuario } from './usuarios/usuario.entity';
import { UsuariosModule } from './usuarios/usuarios.module';
import { Venta } from './ventas/venta.entity';
import { VentasModule } from './ventas/ventas.module';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'dev-secret-cambiar-en-produccion',
      signOptions: { expiresIn: '8h' },
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      // DATABASE_URL (Neon, Supabase, Render...) o variables sueltas (DB_HOST, DB_USER...)
      ...(process.env.DATABASE_URL
        ? { url: process.env.DATABASE_URL }
        : {
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT || 5432),
            username: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            database: process.env.DB_NAME || 'stockmoda',
          }),
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
      entities: [Usuario, Categoria, Producto, Venta, Acceso],
      // Crea/actualiza las tablas solas. Cómodo para el proyecto; en producción real se usan migraciones.
      synchronize: process.env.DB_SYNC !== 'false',
    }),
    TypeOrmModule.forFeature([Usuario, Categoria, Producto, Venta]),
    AuthModule,
    AccesosModule,
    UsuariosModule,
    CategoriasModule,
    ProductosModule,
    VentasModule,
    ReportesModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
