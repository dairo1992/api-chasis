import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseConfig } from './shared/config/database.config';
import { TenancyModule } from './tenancy/tenancy.module';
import { UsersModule } from './users/users.module';
import { CompaniesModule } from './companies/companies.module';
import { AuthModule } from './auth/auth.module';
import { ModulesModule } from './modules/modules.module';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';

@Module({
  imports: [
    // 1. Configuración global
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // 2. Base de datos
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useClass: DatabaseConfig,
    }),

    // 3. Módulos base (sin dependencias de Auth)
    TenancyModule,

    // 4. Módulos de dominio
    UsersModule,
    CompaniesModule,
    ModulesModule,
    RolesModule,
    PermissionsModule,

    // 5. Módulo de autenticación (después de sus dependencias)
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
