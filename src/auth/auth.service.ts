import { Injectable, BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';

import { User } from 'src/users/entities/user/user.entity';
import { RegisterDto } from './dto/register.dto';
import { ForgotDto } from './dto/forgot.dto';
import { ResetDto } from './dto/reset.dto';
import { PasswordReset } from './entities/password-reset.entity';

import { Empresa } from 'src/empresas/entity/empresa.entity';
import { Startup } from 'src/startups/entity/startup.entity';
import { Universidade } from 'src/universidades/entity/universidade.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(PasswordReset) private readonly resetRepo: Repository<PasswordReset>,
    @InjectRepository(Empresa) private readonly empRepo: Repository<Empresa>,
    @InjectRepository(Startup) private readonly stRepo: Repository<Startup>,
    @InjectRepository(Universidade) private readonly uniRepo: Repository<Universidade>,
    private readonly jwt: JwtService,
  ) {}

  // LOGIN
  async validateUser(email: string, senha: string) {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) return null;
    const ok = await bcrypt.compare(senha, user.senha);
    return ok ? user : null;
  }
  async login(email: string, senha: string) {
    const user = await this.validateUser(email, senha);
    if (!user) throw new UnauthorizedException('Credenciais inválidas.');
    const payload = { sub: user.id, tipo: user.tipo };
    return { access_token: await this.jwt.signAsync(payload) };
  }

  // REGISTER (cria o perfil com dados do tipo)
  async register(dto: RegisterDto) {
    const exists = await this.userRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new BadRequestException('E-mail já cadastrado.');

    const senhaHash = await bcrypt.hash(dto.senha, 10);
    const user = this.userRepo.create({ nome: dto.nome, email: dto.email, senha: senhaHash, tipo: dto.tipo });
    await this.userRepo.save(user);

    if (dto.tipo === 'empresa') {
      await this.empRepo.save(this.empRepo.create({ user, ...(dto.empresa || {}) }));
    } else if (dto.tipo === 'startup') {
      await this.stRepo.save(this.stRepo.create({ user, ...(dto.startup || {}) }));
    } else if (dto.tipo === 'universidade') {
      await this.uniRepo.save(this.uniRepo.create({ user, ...(dto.universidade || {}) }));
    }

    return { ok: true, message: 'Usuário e perfil criados. Faça login.' };
  }

  // FORGOT
  async forgot(dto: ForgotDto, appUrl: string) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user) throw new NotFoundException('Usuário não encontrado.');
    const token = randomBytes(24).toString('hex');
    const expires = new Date(Date.now() + 30 * 60 * 1000);
    await this.resetRepo.save(this.resetRepo.create({ user, token, expires_at: expires }));
    console.log('[RESET-PASSWORD]', `${appUrl}/reset?token=${token}`);
    return { ok: true, message: 'Enviamos o link de redefinição (veja o log do servidor).' };
  }

  // RESET
  async reset(dto: ResetDto) {
    const pr = await this.resetRepo.findOne({ where: { token: dto.token }, relations: ['user'] });
    if (!pr) throw new BadRequestException('Token inválido.');
    if (pr.used_at) throw new BadRequestException('Token já utilizado.');
    if (pr.expires_at.getTime() < Date.now()) throw new BadRequestException('Token expirado.');
    pr.used_at = new Date();
    await this.resetRepo.save(pr);
    pr.user.senha = await bcrypt.hash(dto.novaSenha, 10);
    await this.userRepo.save(pr.user);
    return { ok: true, message: 'Senha alterada com sucesso.' };
  }
}
