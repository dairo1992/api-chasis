import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Module } from '../domain/entities/module.entity';

@Injectable()
export class ModulesService {
  constructor(
    @InjectRepository(Module)
    private readonly moduleRepository: Repository<Module>,
  ) {}

  async create(createModuleDto: {
    name: string;
    description?: string;
  }): Promise<Module> {
    const module = this.moduleRepository.create(createModuleDto);
    return this.moduleRepository.save(module);
  }

  async findAll(): Promise<Module[]> {
    return this.moduleRepository.find();
  }

  async findOne(id: number): Promise<Module | null> {
    return this.moduleRepository.findOneBy({ id });
  }

  async update(
    id: number,
    updateModuleDto: { name?: string; description?: string },
  ): Promise<Module | null> {
    await this.moduleRepository.update(id, updateModuleDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.moduleRepository.delete(id);
  }
}
