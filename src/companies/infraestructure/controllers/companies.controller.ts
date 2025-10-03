import {
    Controller,
    Get,
    Body,
    Patch,
    UseGuards,
    ForbiddenException,
} from '@nestjs/common';
import { CompaniesService } from '../../application/companies.service';


import * as jwtPayloadInterface from '../../../auth/domain/interfaces/jwt-payload.interface';
import { JwtAuthGuard } from 'src/auth/infraestructure/guards/jwt-auth.guard';
import { TenancyService } from 'src/tenancy/application/tenancy.service';
import { UpdateCompanyDto } from 'src/companies/application/dto/update-company.dto';
import { CurrentUser } from 'src/shared/decorators/current-user.decorator';

/**
 * Controlador para gestionar la información de la empresa (tenant).
 * Todas las rutas están protegidas y operan en el contexto de la empresa
 * a la que el usuario ha accedido.
 */
@UseGuards(JwtAuthGuard)
@Controller('companies')
export class CompaniesController {
    constructor(
        private readonly companiesService: CompaniesService,
        private readonly tenancyService: TenancyService,
    ) { }

    /**
     * Obtiene los detalles de la empresa actual en la que el usuario ha iniciado sesión.
     */
    @Get('current')
    async findCurrentCompany() {
        const companyId = this.tenancyService.getTenantId();
        if (!companyId) {
            throw new ForbiddenException(
                'No se pudo determinar la empresa actual.',
            );
        }
        // La lógica para buscar la empresa por su ID se implementaría en el servicio
        // return this.companiesService.findOneById(companyId);
        return {
            message:
                'Endpoint para obtener los detalles de la empresa actual. Lógica por implementar.',
            companyId,
        };
    }

    /**
     * Actualiza los detalles de la empresa actual.
     * Solo ciertos roles (ej. 'owner', 'admin') deberían poder hacer esto.
     * La lógica de permisos por rol se implementaría con un Guard de Roles.
     */
    @Patch('current')
    async updateCurrentCompany(
        @Body() updateCompanyDto: UpdateCompanyDto,
        @CurrentUser() user: jwtPayloadInterface.JwtPayload,
    ) {
        const companyId = this.tenancyService.getTenantId();

        // Aquí iría la lógica de autorización (ej. solo el dueño o admin puede editar)
        // const company = await this.companiesService.findOneById(companyId);
        // if (company.ownerUserId !== user.sub) {
        //   throw new ForbiddenException('No tienes permiso para editar esta empresa');
        // }

        // return this.companiesService.update(companyId, updateCompanyDto);
        return {
            message: 'Endpoint para actualizar la empresa actual. Lógica por implementar.',
            companyId,
            userId: user.sub,
            updateData: updateCompanyDto,
        };
    }
}
