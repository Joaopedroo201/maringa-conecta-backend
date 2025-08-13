import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InteressesService } from './interesses.service';
import { InteressesController } from './interesses.controller';
import { Interesse } from './entity/interesse.entity';
import { Empresa } from '../empresas/entity/empresa.entity';
import { Startup } from '../startups/entity/startup.entity';
import { Universidade } from '../universidades/entity/universidade.entity';
import { User } from '../users/entities/user/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Interesse, Empresa, Startup, Universidade, User])],
  controllers: [InteressesController],
  providers: [InteressesService],
  exports: [InteressesService],
})
export class InteressesModule {}