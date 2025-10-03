import { Module, Scope } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TenancyService } from './application/tenancy.service';
import { TenancyGuard } from './application/tenancy.guard';

@Module({
  providers: [
    // El servicio se provee con Scope.REQUEST para que se cree una nueva instancia
    // por cada solicitud entrante. Esto es crucial para el aislamiento de tenants.
    {
      provide: TenancyService,
      useClass: TenancyService,
      scope: Scope.REQUEST,
    },
    // Registrar el TenancyGuard globalmente para que se ejecute en cada petición protegida.
    // Se ejecutará DESPUÉS del JwtAuthGuard.
    {
      provide: APP_GUARD,
      useClass: TenancyGuard,
    }
  ],
  exports: [TenancyService],
})
export class TenancyModule { }
