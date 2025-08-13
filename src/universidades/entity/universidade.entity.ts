import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { User } from 'src/users/entities/user/user.entity';

@Entity('universidades')
@Unique(['user'])
export class Universidade {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { eager: true })
  @JoinColumn()
  user: User;

  @Column({ type: 'varchar' })
  nome_universidade: string;

  @Column({ type: 'varchar', length: 14, nullable: true })
  cnpj?: string;

  @Column({ type: 'varchar', nullable: true })
  site?: string;

  @Column({ type: 'varchar', nullable: true })
  telefone?: string;

  @Column({ type: 'varchar', nullable: true })
  cidade?: string;

  @Column({ type: 'varchar', nullable: true })
  estado?: string;

  @Column({ type: 'text', nullable: true })
  laboratorios_disponiveis?: string;

  @Column({ type: 'boolean', default: true })
  publico: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}