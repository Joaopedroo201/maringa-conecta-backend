import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Empresa } from './entity/empresa.entity';
import { EmpresasService } from './empresas.service';
import { EmpresasController } from './empresas.controller';
import { User } from 'src/users/entities/user/user.entity';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Empresa, User]), UsersModule],
  providers: [EmpresasService],
  controllers: [EmpresasController],
})
export class EmpresasModule {}
