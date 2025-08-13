import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EmpresasModule } from './empresas/empresas.module';
import { StartupsModule } from './startups/startups.module';
import { UniversidadesModule } from './universidades/universidades.module';
import { BuscarModule } from './buscar/buscar.module';
import { InteressesModule } from './interesses/interesses.module';

@Module({
  imports: [
    // Carrega as variáveis do .env automaticamente
    ConfigModule.forRoot({ isGlobal: true }),

    // Configura o TypeORM dinamicamente com base no .env
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: config.get('DB_PORT'),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true, // alterar em produção
      }),
    }),

    AuthModule,
    UsersModule,
    EmpresasModule,
    StartupsModule,
    UniversidadesModule,
    BuscarModule,
    InteressesModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
