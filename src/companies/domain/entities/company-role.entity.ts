import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Company } from './company.entity';
import { Role } from 'src/roles/domain/entities/role.entity';

@Entity('company_roles')
export class CompanyRole {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ name: 'company_id' })
  companyId: number;

  @Column({ name: 'role_id' })
  roleId: number;

  @ManyToOne(() => Company, (company) => company.companyRoles)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'role_id' })
  role: Role;
}
