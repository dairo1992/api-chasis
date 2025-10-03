import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TenancyService } from './tenancy.service';

/**
 * Este guard se asegura de que la información del tenant (extraída del JWT)
 * se establezca en el TenancyService. Se ejecuta después del guard de autenticación.
 */
@Injectable()
export class TenancyGuard implements CanActivate {
  constructor(
      private readonly tenancyService: TenancyService,
      private readonly reflector: Reflector
    ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // Payload del JWT

    // Si no hay usuario en la request (ruta pública), permitimos el paso.
    // Si la ruta debe ser protegida, JwtAuthGuard ya la habrá bloqueado.
    if (!user) {
      return true;
    }

    const { companyId } = user;
    if (companyId) {
      this.tenancyService.setTenant({ id: companyId });
    }

    return true;
  }
}
