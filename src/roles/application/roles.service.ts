import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../domain/entities/role.entity';
import { ModulesService } from 'src/modules/application/modules.service';
import { PermissionsService } from 'src/permissions/application/permissions.service';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly modulesService: ModulesService,
    private readonly permissionsService: PermissionsService,
  ) {}

  async create(createRoleDto: {
    name: string;
    description?: string;
  }): Promise<Role> {
    const role = this.roleRepository.create(createRoleDto);
    return this.roleRepository.save(role);
  }

  async findAll(): Promise<Role[]> {
    return this.roleRepository.find({ relations: ['modules', 'permissions'] });
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['modules', 'permissions'],
    });
    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }
    return role;
  }

  async update(
    id: number,
    updateRoleDto: { name?: string; description?: string },
  ): Promise<Role> {
    await this.roleRepository.update(id, updateRoleDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.roleRepository.delete(id);
  }

  async addModuleToRole(roleId: number, moduleId: number): Promise<Role> {
    const role = await this.findOne(roleId);
    const module = await this.modulesService.findOne(moduleId);
    if (!module) {
      throw new NotFoundException(`Module with ID ${moduleId} not found`);
    }
    role.modules.push(module);
    return this.roleRepository.save(role);
  }

  async removeModuleFromRole(roleId: number, moduleId: number): Promise<Role> {
    const role = await this.findOne(roleId);
    role.modules = role.modules.filter((module) => module.id !== moduleId);
    return this.roleRepository.save(role);
  }

  async addPermissionToRole(
    roleId: number,
    permissionId: number,
  ): Promise<Role> {
    const role = await this.findOne(roleId);
    const permission = await this.permissionsService.findOne(permissionId);
    if (!permission) {
      throw new NotFoundException(
        `Permission with ID ${permissionId} not found`,
      );
    }
    role.permissions.push(permission);
    return this.roleRepository.save(role);
  }

  async removePermissionFromRole(
    roleId: number,
    permissionId: number,
  ): Promise<Role> {
    const role = await this.findOne(roleId);
    role.permissions = role.permissions.filter(
      (permission) => permission.id !== permissionId,
    );
    return this.roleRepository.save(role);
  }
}
