import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Logger
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from 'src/users/application/users.service';
import { CompaniesService } from 'src/companies/application/companies.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { JwtPayload } from '../domain/interfaces/jwt-payload.interface';
import { EntityManager } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { Company } from 'src/companies/domain/entities/company.entity';
import { CompanyUser } from 'src/companies/domain/entities/company-user.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private readonly usersService: UsersService,
    private readonly companiesService: CompaniesService,
    private readonly jwtService: JwtService,
    private readonly entityManager: EntityManager,
  ) { }

  async register(registerDto: RegisterAuthDto) {
    const { firstName, lastName, email, password, companyName } = registerDto;

    return this.entityManager.transaction(async (transactionalEntityManager) => {
      // 1. Verificar si el usuario ya existe
      const existingUser = await this.usersService.findOneByEmail(email);
      if (existingUser) {
        throw new ConflictException('El correo electrónico ya está en uso');
      }

      // 2. Crear y guardar el nuevo usuario
      const salt = await bcrypt.genSalt();
      const passwordHash = await bcrypt.hash(password, salt);

      const user = new User();
      user.firstName = firstName;
      user.lastName = lastName;
      user.email = email;
      user.passwordHash = passwordHash;
      const newUser = await transactionalEntityManager.save(user);
      this.logger.log(`Usuario creado: ${newUser.id} - ${newUser.email}`);

      // 3. Crear y guardar la nueva empresa
      const company = new Company();
      company.name = companyName;
      company.owner = newUser;
      const newCompany = await transactionalEntityManager.save(company);
      this.logger.log(`Empresa creada: ${newCompany.id} - ${newCompany.name}`);

      // 4. Asociar el usuario a la empresa
      const companyUser = new CompanyUser();
      companyUser.company = newCompany;
      companyUser.user = newUser;
      await transactionalEntityManager.save(companyUser);
      this.logger.log(`Usuario ${newUser.id} asociado a empresa ${newCompany.id}`);

      return {
        message: 'Registro exitoso. Ahora puedes iniciar sesión.',
        user: { id: newUser.uuid, email: newUser.email },
        company: { id: newCompany.uuid, name: newCompany.name },
      };
    });
  }

  async login(loginDto: LoginAuthDto) {
    const { email, password, companyUuid } = loginDto;
    this.logger.log(`Intento de login: ${email} en empresa ${companyUuid}`);

    const user = await this.usersService.findUserWithPassword(email);
    if (!user) {
      this.logger.warn(`Usuario no encontrado: ${email}`);
      throw new UnauthorizedException('Usuario no encontrado');
    }
    this.logger.log(`Usuario encontrado: ${user.id} - ${user.email}`);
    const isPasswordMatching = await bcrypt.compare(
      password,
      user.passwordHash,
    );
    if (!isPasswordMatching) {
      this.logger.warn(`Contraseña incorrecta para usuario: ${email}`);
      throw new UnauthorizedException('Contraseña incorrecta');
    }
    this.logger.log(`Contraseña validada para usuario: ${user.id}`);

    const payload: JwtPayload = {
      sub: user.id,
      uuid: user.uuid,
      email: user.email,
      companyId: 0,
      companyUuid: '',
    };

    if (companyUuid) {
      const company = await this.companiesService.findOneByUuid(companyUuid);
      if (!company) {
        this.logger.warn(`Empresa no encontrada: ${companyUuid}`);
        throw new UnauthorizedException('Empresa no encontrada');
      }

      this.logger.log(`Empresa encontrada: ${company.id} - ${company.name}`);
      const isUserInCompany = await this.companiesService.isUserInCompany(
        company.id,
        user.id,
      );

      if (!isUserInCompany) {
        this.logger.warn(`Usuario ${user.id} no pertenece a empresa ${company.id}`);
        throw new UnauthorizedException('El usuario no pertenece a esta empresa');
      }
      payload.companyId = company.id;
      payload.companyUuid = company.uuid;
    }
    this.logger.log(`Payload creado:`, JSON.stringify(payload));



    return {
      accessToken: this.jwtService.sign(payload),
    };
  }
}
