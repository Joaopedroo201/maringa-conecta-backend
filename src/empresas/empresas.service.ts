import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Empresa } from './entity/empresa.entity';
import { User } from 'src/users/entities/user/user.entity';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';

@Injectable()
export class EmpresasService {
  constructor(
    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findMe(userId: string): Promise<Empresa> {
    const empresa = await this.empresaRepo.findOne({
      where: { user: { id: userId } },
    });
    if (!empresa) throw new NotFoundException('Perfil de empresa não encontrado.');
    return empresa;
  }

  async createForUser(userId: string, dto: CreateEmpresaDto): Promise<Empresa> {
    // 1 por usuário (apenas não deletados)
    const existsForUser = await this.empresaRepo.findOne({
      where: { user: { id: userId } },
    });
    if (existsForUser) {
      throw new ConflictException('Empresa já cadastrada para este usuário.');
    }

    // CNPJ único (se informado)
    if (dto.cnpj) {
      const existsCnpj = await this.empresaRepo.findOne({
        where: { cnpj: dto.cnpj },
        withDeleted: true, // para dar feedback claro mesmo se houve soft delete
      });
      if (existsCnpj) {
        throw new ConflictException('CNPJ já cadastrado em outra empresa (inclusive registros excluídos).');
      }
    }

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuário não encontrado.');

    const empresa = this.empresaRepo.create({ ...dto, user });
    return this.empresaRepo.save(empresa);
  }

  async updateMe(userId: string, dto: UpdateEmpresaDto): Promise<Empresa> {
    const empresa = await this.findMe(userId);

    // se atualizar CNPJ, garanta unicidade
    if (dto.cnpj && dto.cnpj !== empresa.cnpj) {
      const dup = await this.empresaRepo.findOne({
        where: { cnpj: dto.cnpj, id: Not(empresa.id) },
        withDeleted: true,
      });
      if (dup) throw new ConflictException('CNPJ já cadastrado em outra empresa (inclusive registros excluídos).');
    }

    Object.assign(empresa, dto);
    return this.empresaRepo.save(empresa);
  }

  async deleteMe(userId: string): Promise<{ ok: true; message: string }> {
    const empresa = await this.empresaRepo.findOne({ where: { user: { id: userId } } });
    if (!empresa) throw new NotFoundException('Perfil de empresa não encontrado.');
    await this.empresaRepo.softRemove(empresa); // seta deleted_at
    return { ok: true, message: 'Perfil de empresa excluído (soft delete).' };
  }

  async findAllPublic(): Promise<Empresa[]> {
    // por padrão, o TypeORM já ignora soft-deletados
    return this.empresaRepo.find({ where: { publico: true } });
  }

  async findPublicById(id: string) {
    const row = await this.empresaRepo.findOne({ where: { id, publico: true } });
    if (!row) throw new NotFoundException('Empresa não encontrada.');
    return row;
  }
}