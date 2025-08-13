import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
  DeleteDateColumn,
} from 'typeorm';
import { User } from 'src/users/entities/user/user.entity';

@Entity('startups')
@Unique(['user'])
export class Startup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { eager: true })
  @JoinColumn()
  user: User;

  @Column({ type: 'varchar' })
  nome_startup: string;

  @Column({ type: 'varchar', length: 14, nullable: true })
  cnpj?: string;

  @Column({ type: 'varchar' })
  segmento_mercado: string;

  @Column({ type: 'int' })
  numero_colaboradores: number;

  @Column({ type: 'text', nullable: true })
  descricao_solucao?: string;

  @Column({ type: 'text', nullable: true })
  cases?: string;

  @Column({ type: 'varchar', nullable: true })
  site?: string;

  @Column({ type: 'varchar', nullable: true })
  telefone?: string;

  @Column({ type: 'varchar', nullable: true })
  cidade?: string;

  @Column({ type: 'varchar', nullable: true })
  estado?: string;

  @Column({ type: 'boolean', default: true })
  publico: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // +++ ADICIONE:
  @DeleteDateColumn()
  deleted_at: Date;
}