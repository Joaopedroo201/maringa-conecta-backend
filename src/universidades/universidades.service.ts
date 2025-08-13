import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Universidade } from './entity/universidade.entity';
import { User } from 'src/users/entities/user/user.entity';
import { CreateUniversidadeDto } from './dto/create-universidade.dto';
import { UpdateUniversidadeDto } from './dto/update-universidade.dto';

@Injectable()
export class UniversidadesService {
  constructor(
    @InjectRepository(Universidade)
    private readonly universidadeRepo: Repository<Universidade>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findMe(userId: string): Promise<Universidade> {
    const uni = await this.universidadeRepo.findOne({
      where: { user: { id: userId } },
    });
    if (!uni) throw new NotFoundException('Perfil de universidade não encontrado.');
    return uni;
  }

  async createForUser(userId: string, dto: CreateUniversidadeDto): Promise<Universidade> {
    const existsForUser = await this.universidadeRepo.findOne({
      where: { user: { id: userId } },
    });
    if (existsForUser) {
      throw new ConflictException('Universidade já cadastrada para este usuário.');
    }

    if (dto.cnpj) {
      const dupCnpj = await this.universidadeRepo.findOne({
        where: { cnpj: dto.cnpj },
        withDeleted: true,
      });
      if (dupCnpj) {
        throw new ConflictException('CNPJ já cadastrado em outra universidade (inclusive registros excluídos).');
      }
    }

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuário não encontrado.');

    const uni = this.universidadeRepo.create({ ...dto, user });
    return this.universidadeRepo.save(uni);
  }

  async updateMe(userId: string, dto: UpdateUniversidadeDto): Promise<Universidade> {
    const uni = await this.findMe(userId);

    if (dto.cnpj && dto.cnpj !== uni.cnpj) {
      const dup = await this.universidadeRepo.findOne({
        where: { cnpj: dto.cnpj, id: Not(uni.id) },
        withDeleted: true,
      });
      if (dup) throw new ConflictException('CNPJ já cadastrado em outra universidade (inclusive registros excluídos).');
    }

    Object.assign(uni, dto);
    return this.universidadeRepo.save(uni);
  }

  async deleteMe(userId: string): Promise<{ ok: true; message: string }> {
    const uni = await this.universidadeRepo.findOne({ where: { user: { id: userId } } });
    if (!uni) throw new NotFoundException('Perfil de universidade não encontrado.');
    await this.universidadeRepo.softRemove(uni);
    return { ok: true, message: 'Perfil de universidade excluído (soft delete).' };
  }

  async findAllPublic(): Promise<Universidade[]> {
    return this.universidadeRepo.find({ where: { publico: true } });
  }

  async findPublicById(id: string) {
    const row = await this.universidadeRepo.findOne({ where: { id, publico: true } });
    if (!row) throw new NotFoundException('Universidade não encontrada.');
    return row;
  }
}