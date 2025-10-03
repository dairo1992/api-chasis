import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from 'src/users/application/users.service';
import { CompaniesService } from 'src/companies/application/companies.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { JwtPayload } from '../domain/interfaces/jwt-payload.interface';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly companiesService: CompaniesService,
        private readonly jwtService: JwtService,
    ) { }

    async register(registerDto: RegisterAuthDto) {
        const { firstName, lastName, email, password, companyName } = registerDto;

        // 1. Verificar si el usuario ya existe
        const existingUser = await this.usersService.findOneByEmail(email);
        if (existingUser) {
            throw new ConflictException('El correo electrónico ya está en uso');
        }

        // Iniciar una transacción para asegurar la atomicidad
        // NOTA: La implementación completa de la transacción dependerá de tu configuración de TypeORM.
        // Aquí se presenta una versión simplificada.

        // 2. Crear el nuevo usuario
        const newUser = await this.usersService.create({
            firstName,
            lastName,
            email,
            password, // El servicio de usuario se encargará de hashear la contraseña
        });

        // 3. Crear la nueva empresa y asignarle el usuario como propietario
        const newCompany = await this.companiesService.create({
            name: companyName,
            ownerUserId: newUser.id,
        });

        // 4. Asociar el usuario a la empresa
        await this.companiesService.addUserToCompany(newCompany.id, newUser.id);

        return {
            message: 'Registro exitoso. Ahora puedes iniciar sesión.',
            user: { id: newUser.uuid, email: newUser.email },
            company: { id: newCompany.uuid, name: newCompany.name },
        };
    }

    async login(loginDto: LoginAuthDto) {
        const { email, password, companyUuid } = loginDto;

        const user = await this.usersService.findUserWithPassword(email);
        if (!user) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const isPasswordMatching = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordMatching) {
            throw new UnauthorizedException('Credenciales inválidas');
        }

        const company = await this.companiesService.findOneByUuid(companyUuid);
        if (!company) {
            throw new UnauthorizedException('Empresa no encontrada');
        }

        const isUserInCompany = await this.companiesService.isUserInCompany(company.id, user.id);
        if (!isUserInCompany) {
            throw new UnauthorizedException('El usuario no pertenece a esta empresa');
        }

        const payload: JwtPayload = {
            sub: user.id,
            uuid: user.uuid,
            email: user.email,
            companyId: company.id,
            companyUuid: company.uuid,
        };

        return {
            accessToken: this.jwtService.sign(payload),
        };
    }
}
