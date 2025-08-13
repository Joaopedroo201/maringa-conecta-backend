import {
  BadRequestException, ConflictException, ForbiddenException,
  Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Interesse } from './entity/interesse.entity';
import { UpdateInteresseDto } from './dto/update-interesse.dto';

import { Empresa } from '../empresas/entity/empresa.entity';
import { Startup } from '../startups/entity/startup.entity';
import { Universidade } from '../universidades/entity/universidade.entity';
import { User } from '../users/entities/user/user.entity';

import { UserType } from '../common/enums/user-type.enum';
import { InterestStatus } from '../common/enums/interest-status.enum';

type TargetSummary = {
  tipo: 'empresa' | 'startup' | 'universidade';
  id: string;
  nome?: string;
  cidade?: string;
  estado?: string;
  cnpj?: string;
};
export type InteresseWithAlvo = Interesse & { alvo?: TargetSummary | null };

@Injectable()
export class InteressesService {
  constructor(
    @InjectRepository(Interesse) private readonly repo: Repository<Interesse>,
    @InjectRepository(Empresa) private readonly empresas: Repository<Empresa>,
    @InjectRepository(Startup) private readonly startups: Repository<Startup>,
    @InjectRepository(Universidade) private readonly universidades: Repository<Universidade>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  /** Resolve { tipo, id } da entidade do usuário logado conforme o tipo do JWT */
  private async getMinhaEntidadeId(
    userId: string,
    userTipo: UserType,
  ): Promise<{ tipo: UserType; id: string }> {
    if (userTipo === UserType.EMPRESA) {
      const e = await this.empresas.findOne({ where: { user: { id: userId } } });
      if (!e) throw new NotFoundException('Perfil de empresa não encontrado para o usuário.');
      return { tipo: UserType.EMPRESA, id: e.id };
    }
    if (userTipo === UserType.STARTUP) {
      const s = await this.startups.findOne({ where: { user: { id: userId } } });
      if (!s) throw new NotFoundException('Perfil de startup não encontrado para o usuário.');
      return { tipo: UserType.STARTUP, id: s.id };
    }
    if (userTipo === UserType.UNIVERSIDADE) {
      const u = await this.universidades.findOne({ where: { user: { id: userId } } });
      if (!u) throw new NotFoundException('Perfil de universidade não encontrado para o usuário.');
      return { tipo: UserType.UNIVERSIDADE, id: u.id };
    }
    throw new BadRequestException('Tipo de usuário não suportado para interesses.');
  }

  /** Create idempotente: se existir ativo -> conflito; se soft-deletado -> reativa; senão cria */
  async create(
    userId: string,
    userTipo: UserType,
    dto: { to_tipo: UserType; to_id: string; mensagem?: string },
  ): Promise<Interesse> {
    const me = await this.getMinhaEntidadeId(userId, userTipo);

    if (userTipo === dto.to_tipo && me.id === dto.to_id) {
      throw new BadRequestException('Não é possível criar interesse em si mesmo.');
    }

    const existente = await this.repo.findOne({
      where: { from_tipo: me.tipo, from_id: me.id, to_tipo: dto.to_tipo, to_id: dto.to_id },
      withDeleted: true,
    });

    if (existente && !existente.deleted_at) {
      // já existe ativo
      throw new ConflictException('Interesse já existe.');
    }

    if (existente && existente.deleted_at) {
      // reativar
      existente.deleted_at = null;
      existente.status = InterestStatus.PENDENTE;
      existente.mensagem = dto.mensagem ?? existente.mensagem ?? null;
      return this.repo.save(existente);
    }

    const novo = this.repo.create({
      from_tipo: me.tipo,
      from_id: me.id,
      to_tipo: dto.to_tipo,
      to_id: dto.to_id,
      mensagem: dto.mensagem,
      status: InterestStatus.PENDENTE,
    });
    return this.repo.save(novo);
  }

  async listOutgoing(userId: string, userTipo: UserType): Promise<InteresseWithAlvo[]> {
    const me = await this.getMinhaEntidadeId(userId, userTipo);
    const rows = await this.repo.find({
      where: { from_tipo: me.tipo, from_id: me.id },
      order: { created_at: 'DESC' },
    });
    return this.attachTargetSummary(rows, 'to');
  }

  async listIncoming(userId: string, userTipo: UserType): Promise<InteresseWithAlvo[]> {
    const me = await this.getMinhaEntidadeId(userId, userTipo);
    const rows = await this.repo.find({
      where: { to_tipo: me.tipo, to_id: me.id },
      order: { created_at: 'DESC' },
    });
    return this.attachTargetSummary(rows, 'from');
  }

  async updateStatus(
    userId: string,
    userTipo: UserType,
    id: string,
    dto: UpdateInteresseDto,
  ): Promise<Interesse> {
    const it = await this.repo.findOne({ where: { id } });
    if (!it) throw new NotFoundException('Interesse não encontrado.');

    const me = await this.getMinhaEntidadeId(userId, userTipo);
    if (it.to_tipo !== me.tipo || it.to_id !== me.id) {
      throw new ForbiddenException('Você não pode alterar este interesse.');
    }

    it.status = dto.status;
    return this.repo.save(it);
  }

  async remove(userId: string, userTipo: UserType, id: string): Promise<{ ok: true }> {
    const it = await this.repo.findOne({ where: { id } });
    if (!it) throw new NotFoundException('Interesse não encontrado.');
    const me = await this.getMinhaEntidadeId(userId, userTipo);
    const souParte =
      (it.from_tipo === me.tipo && it.from_id === me.id) ||
      (it.to_tipo === me.tipo && it.to_id === me.id);
    if (!souParte) throw new ForbiddenException('Sem permissão para remover.');
    await this.repo.softRemove(it);
    return { ok: true };
  }

  private async attachTargetSummary(rows: Interesse[], side: 'to'|'from'): Promise<InteresseWithAlvo[]> {
    const out: InteresseWithAlvo[] = [];
    for (const r of rows) {
      const tipo = side === 'to' ? r.to_tipo : r.from_tipo;
      const id = side === 'to' ? r.to_id : r.from_id;

      let alvo: TargetSummary | null = null;
      if (tipo === UserType.EMPRESA) {
        const e = await this.empresas.findOne({ where: { id } });
        if (e) alvo = { tipo: 'empresa', id: e.id, nome: e.nome_fantasia || e.razao_social, cidade: e.cidade, estado: e.estado, cnpj: e.cnpj };
      } else if (tipo === UserType.STARTUP) {
        const s = await this.startups.findOne({ where: { id } });
        if (s) alvo = { tipo: 'startup', id: s.id, nome: s.nome_startup, cidade: s.cidade, estado: s.estado, cnpj: s.cnpj ?? undefined };
      } else if (tipo === UserType.UNIVERSIDADE) {
        const u = await this.universidades.findOne({ where: { id } });
        if (u) alvo = { tipo: 'universidade', id: u.id, nome: u.nome_universidade, cidade: u.cidade, estado: u.estado, cnpj: u.cnpj ?? undefined };
      }

      out.push({ ...r, alvo });
    }
    return out;
  }

  async check(userId: string, userTipo: UserType, to_tipo: UserType, to_id: string) {
    const me = await this.getMinhaEntidadeId(userId, userTipo);
    const found = await this.repo.findOne({
      where: { from_tipo: me.tipo, from_id: me.id, to_tipo, to_id },
    });
    return found ? { exists: true, id: found.id, status: found.status } : { exists: false };
  }
}