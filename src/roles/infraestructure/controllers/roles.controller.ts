import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { RolesService } from 'src/roles/application/roles.service';

@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  create(@Body() createRoleDto: { name: string; description?: string }) {
    return this.rolesService.create(createRoleDto);
  }

  @Get()
  findAll() {
    return this.rolesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateRoleDto: { name?: string; description?: string },
  ) {
    return this.rolesService.update(+id, updateRoleDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.rolesService.remove(+id);
  }

  @Post(':roleId/modules/:moduleId')
  addModuleToRole(
    @Param('roleId') roleId: string,
    @Param('moduleId') moduleId: string,
  ) {
    return this.rolesService.addModuleToRole(+roleId, +moduleId);
  }

  @Delete(':roleId/modules/:moduleId')
  removeModuleFromRole(
    @Param('roleId') roleId: string,
    @Param('moduleId') moduleId: string,
  ) {
    return this.rolesService.removeModuleFromRole(+roleId, +moduleId);
  }

  @Post(':roleId/permissions/:permissionId')
  addPermissionToRole(
    @Param('roleId') roleId: string,
    @Param('permissionId') permissionId: string,
  ) {
    return this.rolesService.addPermissionToRole(+roleId, +permissionId);
  }

  @Delete(':roleId/permissions/:permissionId')
  removePermissionFromRole(
    @Param('roleId') roleId: string,
    @Param('permissionId') permissionId: string,
  ) {
    return this.rolesService.removePermissionFromRole(+roleId, +permissionId);
  }
}
