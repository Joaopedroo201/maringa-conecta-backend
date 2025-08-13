import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UniversidadesController } from './universidades.controller';
import { UniversidadesService } from './universidades.service';
import { Universidade } from './entity/universidade.entity';
import { User } from 'src/users/entities/user/user.entity';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Universidade, User]), UsersModule],
  controllers: [UniversidadesController],
  providers: [UniversidadesService],
})
export class UniversidadesModule {}
