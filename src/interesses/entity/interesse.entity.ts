import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index
} from 'typeorm';
import { UserType } from 'src/common/enums/user-type.enum';

// Mantém o enum como string literal se preferir centralizar em outro arquivo
export type InterestStatus = 'pendente' | 'aceito' | 'recusado';

@Entity('interesses')
@Index(
  'uniq_interesse_pair_active',
  ['from_tipo', 'from_id', 'to_tipo', 'to_id'],
  { unique: true, where: '"deleted_at" IS NULL' } // índice único só para ativos
)
export class Interesse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: UserType })
  from_tipo: UserType;

  @Column({ type: 'uuid' })
  from_id: string;

  @Column({ type: 'enum', enum: UserType })
  to_tipo: UserType;

  @Column({ type: 'uuid' })
  to_id: string;

  @Column({ type: 'enum', enum: ['pendente','aceito','recusado'], default: 'pendente' })
  status: InterestStatus;

  @Column({ type: 'text', nullable: true })
  mensagem?: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({ nullable: true })
  deleted_at?: Date | null;
}