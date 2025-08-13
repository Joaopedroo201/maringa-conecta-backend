import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StartupsController } from './startups.controller';
import { StartupsService } from './startups.service';
import { Startup } from './entity/startup.entity';
import { User } from 'src/users/entities/user/user.entity';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Startup, User]), UsersModule],
  controllers: [StartupsController],
  providers: [StartupsService],
})
export class StartupsModule {}
