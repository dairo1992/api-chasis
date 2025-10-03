import { forwardRef, Module } from '@nestjs/common';
import { UsersService } from './application/users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyUser } from 'src/companies/domain/entities/company-user.entity';
import { User } from './entities/user.entity';
import { TenancyModule } from 'src/tenancy/tenancy.module';
import { UsersController } from './infraestructure/controllers/users.controller';
@Module({
    imports: [
        TypeOrmModule.forFeature([User, CompanyUser]), // <--- SE AÑADE CompanyUser AQUÍ
        TenancyModule,
    ],
    controllers: [UsersController],
    providers: [UsersService],
    exports: [UsersService], // Exportamos para que otros módulos (como AuthModule) puedan usarlo
})
export class UsersModule { }

