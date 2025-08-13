import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BuscarController } from './buscar.controller';
import { BuscarService } from './buscar.service';
import { Empresa } from 'src/empresas/entity/empresa.entity';
import { Startup } from 'src/startups/entity/startup.entity';
import { Universidade } from 'src/universidades/entity/universidade.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Empresa, Startup, Universidade])],
  controllers: [BuscarController],
  providers: [BuscarService],
})
export class BuscarModule {}