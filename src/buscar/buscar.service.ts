import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Empresa } from 'src/empresas/entity/empresa.entity';
import { Startup } from 'src/startups/entity/startup.entity';
import { Universidade } from 'src/universidades/entity/universidade.entity';
import { BuscarDto } from './dto/buscar.dto';

type ItemBase = {
  id: string;
  tipo: 'empresa' | 'startup' | 'universidade';
  nome: string;
  segmento?: string | null;
  cidade?: string | null;
  estado?: string | null;
  resumo?: string | null;
};

type Resp = { page:number; limit:number; total:number; totalPages:number; items: ItemBase[]; };

@Injectable()
export class BuscarService {
  constructor(
    @InjectRepository(Empresa) private readonly empresaRepo: Repository<Empresa>,
    @InjectRepository(Startup) private readonly startupRepo: Repository<Startup>,
    @InjectRepository(Universidade) private readonly universidadeRepo: Repository<Universidade>,
  ) {}

  async buscar(dto: BuscarDto): Promise<Resp> {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 12;
    const skip = (page - 1) * limit;

    if (dto.tipo === 'empresa') {
      const [data, total] = await this.buscarEmpresas(dto, skip, limit);
      return this.wrap(data, total, page, limit);
    }
    if (dto.tipo === 'startup') {
      const [data, total] = await this.buscarStartups(dto, skip, limit);
      return this.wrap(data, total, page, limit);
    }
    if (dto.tipo === 'universidade') {
      const [data, total] = await this.buscarUniversidades(dto, skip, limit);
      return this.wrap(data, total, page, limit);
    }

    // agregado simples (MVP): carrega “lotes” e pagina em memória
    const [empresas]     = await this.buscarEmpresas(dto, 0, 1000);
    const [startups]     = await this.buscarStartups(dto, 0, 1000);
    const [universidades]= await this.buscarUniversidades(dto, 0, 1000);

    const merged = [...empresas, ...startups, ...universidades];
    // ordena por nome p/ deixar estável
    merged.sort((a,b)=> (a.nome||'').localeCompare(b.nome||'', 'pt-BR'));

    const total = merged.length;
    const paginated = merged.slice(skip, skip + limit);

    return this.wrap(paginated, total, page, limit);
  }

  private wrap(items: ItemBase[], total: number, page: number, limit: number): Resp {
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return { page, limit, total, totalPages, items };
  }

  private async buscarEmpresas(dto: BuscarDto, skip: number, take: number): Promise<[ItemBase[], number]> {
    const qb = this.empresaRepo.createQueryBuilder('e').where('e.publico = true');

    if (dto.segmento) qb.andWhere('e.segmento_mercado ILIKE :segmento', { segmento: `%${dto.segmento}%` });
    if (dto.cidade)   qb.andWhere('e.cidade ILIKE :cidade', { cidade: `%${dto.cidade}%` });
    if (dto.estado)   qb.andWhere('e.estado ILIKE :estado', { estado: `%${dto.estado}%` });

    if (dto.q) {
      qb.andWhere(`(
        e.nome_fantasia ILIKE :q OR
        e.razao_social ILIKE :q OR
        e.descricao ILIKE :q OR
        e.necessidades ILIKE :q OR
        e.segmento_mercado ILIKE :q OR
        e.cidade ILIKE :q OR
        e.estado ILIKE :q
      )`, { q: `%${dto.q}%` });
    }

    qb.orderBy('e.created_at', 'DESC').skip(skip).take(take);

    const [rows, total] = await qb.getManyAndCount();

    const mapped: ItemBase[] = rows.map((e) => ({
      id: e.id,
      tipo: 'empresa',
      nome: e.nome_fantasia ?? e.razao_social,
      segmento: e.segmento_mercado ?? null,
      cidade: e.cidade ?? null,
      estado: e.estado ?? null,
      resumo: e.descricao ?? e.necessidades ?? null,
    }));

    return [mapped, total];
  }

  private async buscarStartups(dto: BuscarDto, skip: number, take: number): Promise<[ItemBase[], number]> {
    const qb = this.startupRepo.createQueryBuilder('s').where('s.publico = true');

    if (dto.segmento) qb.andWhere('s.segmento_mercado ILIKE :segmento', { segmento: `%${dto.segmento}%` });
    if (dto.cidade)   qb.andWhere('s.cidade ILIKE :cidade', { cidade: `%${dto.cidade}%` });
    if (dto.estado)   qb.andWhere('s.estado ILIKE :estado', { estado: `%${dto.estado}%` });

    if (dto.q) {
      qb.andWhere(`(
        s.nome_startup ILIKE :q OR
        s.descricao_solucao ILIKE :q OR
        s.cases ILIKE :q OR
        s.segmento_mercado ILIKE :q OR
        s.cidade ILIKE :q OR
        s.estado ILIKE :q
      )`, { q: `%${dto.q}%` });
    }

    qb.orderBy('s.created_at', 'DESC').skip(skip).take(take);

    const [rows, total] = await qb.getManyAndCount();

    const mapped: ItemBase[] = rows.map((s) => ({
      id: s.id,
      tipo: 'startup',
      nome: s.nome_startup,
      segmento: s.segmento_mercado ?? null,
      cidade: s.cidade ?? null,
      estado: s.estado ?? null,
      resumo: s.descricao_solucao ?? s.cases ?? null,
    }));

    return [mapped, total];
  }

  private async buscarUniversidades(dto: BuscarDto, skip: number, take: number): Promise<[ItemBase[], number]> {
    const qb = this.universidadeRepo.createQueryBuilder('u').where('u.publico = true');

    if (dto.segmento) qb.andWhere('u.laboratorios_disponiveis ILIKE :segmento', { segmento: `%${dto.segmento}%` });
    if (dto.cidade)   qb.andWhere('u.cidade ILIKE :cidade', { cidade: `%${dto.cidade}%` });
    if (dto.estado)   qb.andWhere('u.estado ILIKE :estado', { estado: `%${dto.estado}%` });

    if (dto.q) {
      qb.andWhere(`(
        u.nome_universidade ILIKE :q OR
        u.laboratorios_disponiveis ILIKE :q OR
        u.cidade ILIKE :q OR
        u.estado ILIKE :q
      )`, { q: `%${dto.q}%` });
    }

    qb.orderBy('u.created_at', 'DESC').skip(skip).take(take);

    const [rows, total] = await qb.getManyAndCount();

    const mapped: ItemBase[] = rows.map((u) => ({
      id: u.id,
      tipo: 'universidade',
      nome: u.nome_universidade,
      segmento: null,
      cidade: u.cidade ?? null,
      estado: u.estado ?? null,
      resumo: u.laboratorios_disponiveis ?? null,
    }));

    return [mapped, total];
  }
}