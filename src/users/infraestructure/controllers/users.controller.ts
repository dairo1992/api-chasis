import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    ParseUUIDPipe,
} from '@nestjs/common';
import { UsersService } from '../../application/users.service';
import { UpdateUserDto } from '../../application/dto/update-user.dto';
import { TenancyService } from 'src/tenancy/application/tenancy.service';
import { JwtAuthGuard } from 'src/auth/infraestructure/guards/jwt-auth.guard';
import { CreateUserDto } from 'src/users/application/dto/create-user.dto';


/**
 * Controlador para gestionar las operaciones CRUD de los usuarios.
 * Todas las rutas están protegidas y requieren un JWT válido.
 * Las operaciones están aisladas por "tenant" (empresa).
 */
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
        private readonly tenancyService: TenancyService,
    ) { }

    /**
     * Endpoint para que un administrador cree un nuevo usuario dentro de su empresa.
     * La creación de usuarios inicial (dueño de la empresa) se hace en auth/register.
     */
    @Post()
    async create(@Body() createUserDto: CreateUserDto) {
        const companyId = this.tenancyService.getTenantId();
        // La lógica para crear y asociar al usuario a la empresa `companyId`
        // debería implementarse en el servicio.
        // return this.usersService.createUserInCompany(createUserDto, companyId);
        return {
            message: 'Endpoint para crear usuario en empresa. Lógica por implementar en el servicio.',
            companyId,
            userData: createUserDto,
        };
    }

    /**
     * Obtiene una lista de todos los usuarios pertenecientes a la empresa actual.
     */
    @Get()
    async findAll() {
        const companyId = this.tenancyService.getTenantId();
        // return this.usersService.findAllInCompany(companyId);
        return {
            message: 'Endpoint para listar usuarios de una empresa. Lógica por implementar en el servicio.',
            companyId,
        };
    }

    /**
     * Busca un usuario específico por su UUID, asegurando que pertenezca a la empresa actual.
     */
    @Get(':uuid')
    async findOne(@Param('uuid', ParseUUIDPipe) uuid: string) {
        const companyId = this.tenancyService.getTenantId();
        // return this.usersService.findOneByUuidInCompany(uuid, companyId);
        return {
            message: 'Endpoint para buscar un usuario por UUID en una empresa. Lógica por implementar en el servicio.',
            uuid,
            companyId,
        };
    }

    /**
     * Actualiza la información de un usuario específico.
     */
    @Patch(':uuid')
    async update(
        @Param('uuid', ParseUUIDPipe) uuid: string,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        const companyId = this.tenancyService.getTenantId();
        // return this.usersService.updateUserInCompany(uuid, updateUserDto, companyId);
        return {
            message: 'Endpoint para actualizar un usuario. Lógica por implementar en el servicio.',
            uuid,
            companyId,
            updateData: updateUserDto
        };
    }

    /**
     * Desactiva un usuario en la empresa actual (Soft Delete).
     */
    @Delete(':uuid')
    async remove(@Param('uuid', ParseUUIDPipe) uuid: string) {
        const companyId = this.tenancyService.getTenantId();
        // return this.usersService.deactivateUserInCompany(uuid, companyId);
        return {
            message: 'Endpoint para desactivar un usuario. Lógica por implementar en el servicio.',
            uuid,
            companyId,
        };
    }
}
