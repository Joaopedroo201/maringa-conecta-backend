import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Startup } from './entity/startup.entity';
import { User } from 'src/users/entities/user/user.entity';
import { CreateStartupDto } from './dto/create-startup.dto';
import { UpdateStartupDto } from './dto/update-startup.dto';

@Injectable()
export class StartupsService {
  constructor(
    @InjectRepository(Startup)
    private readonly startupRepo: Repository<Startup>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findMe(userId: string): Promise<Startup> {
    const startup = await this.startupRepo.findOne({
      where: { user: { id: userId } },
    });
    if (!startup) throw new NotFoundException('Perfil de startup não encontrado.');
    return startup;
  }

  async createForUser(userId: string, dto: CreateStartupDto): Promise<Startup> {
    const existsForUser = await this.startupRepo.findOne({
      where: { user: { id: userId } },
    });
    if (existsForUser) {
      throw new ConflictException('Startup já cadastrada para este usuário.');
    }

    if (dto.cnpj) {
      const dupCnpj = await this.startupRepo.findOne({
        where: { cnpj: dto.cnpj },
        withDeleted: true,
      });
      if (dupCnpj) {
        throw new ConflictException('CNPJ já cadastrado em outra startup (inclusive registros excluídos).');
      }
    }

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuário não encontrado.');

    const startup = this.startupRepo.create({ ...dto, user });
    return this.startupRepo.save(startup);
  }

  async updateMe(userId: string, dto: UpdateStartupDto): Promise<Startup> {
    const startup = await this.findMe(userId);

    if (dto.cnpj && dto.cnpj !== startup.cnpj) {
      const dup = await this.startupRepo.findOne({
        where: { cnpj: dto.cnpj, id: Not(startup.id) },
        withDeleted: true,
      });
      if (dup) throw new ConflictException('CNPJ já cadastrado em outra startup (inclusive registros excluídos).');
    }

    Object.assign(startup, dto);
    return this.startupRepo.save(startup);
  }

  async deleteMe(userId: string): Promise<{ ok: true; message: string }> {
    const startup = await this.startupRepo.findOne({ where: { user: { id: userId } } });
    if (!startup) throw new NotFoundException('Perfil de startup não encontrado.');
    await this.startupRepo.softRemove(startup);
    return { ok: true, message: 'Perfil de startup excluído (soft delete).' };
  }

  async findAllPublic(): Promise<Startup[]> {
    return this.startupRepo.find({ where: { publico: true } });
  }
  
  async findPublicById(id: string) {
    const row = await this.startupRepo.findOne({ where: { id, publico: true } });
    if (!row) throw new NotFoundException('Startup não encontrada.');
    return row;
  }
}