import { Injectable, Scope } from '@nestjs/common';

export interface Tenant {
  id: number;
}

@Injectable({ scope: Scope.REQUEST })
export class TenancyService {
  private tenant: Tenant;

  setTenant(tenant: Tenant) {
    this.tenant = tenant;
  }

  getTenant(): Tenant {
    return this.tenant;
  }

  getTenantId(): number {
      return this.tenant?.id;
  }
}
