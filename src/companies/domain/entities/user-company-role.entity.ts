import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { CompanyUser } from './company-user.entity';
import { Role } from 'src/roles/domain/entities/role.entity';

@Entity('user_company_roles')
export class UserCompanyRole {
  @PrimaryGeneratedColumn({ type: 'bigint', unsigned: true })
  id: number;

  @Column({ name: 'company_user_id' })
  companyUserId: number;

  @Column({ name: 'role_id' })
  roleId: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @ManyToOne(() => CompanyUser, companyUser => companyUser.userCompanyRoles)
  @JoinColumn({ name: 'company_user_id' })
  companyUser: CompanyUser;

  @ManyToOne(() => Role, role => role.userCompanyRoles)
  @JoinColumn({ name: 'role_id' })
  role: Role;
}
