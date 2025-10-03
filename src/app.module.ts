import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { DatabaseConfig } from './shared/config/database.config';
import { AuthModule } from './auth/auth.module';
import { CompaniesModule } from './companies/companies.module';
import { TenancyModule } from './tenancy/tenancy.module';

@Module({
  imports: [
    // Módulo de configuración para manejar variables de entorno
    ConfigModule.forRoot({
      isGlobal: true, // Hace que ConfigModule esté disponible en toda la app
      envFilePath: '.env',
    }),

    // Módulo de TypeORM para la conexión con la base de datos
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useClass: DatabaseConfig,
    }),

    // Módulos de dominio
    AuthModule,
    UsersModule,
    CompaniesModule,
    TenancyModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule { }
