import { Controller, Get, Patch, Post, Delete, Body, UseGuards, Request, Param } from '@nestjs/common';
import { StartupsService } from './startups.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateStartupDto } from './dto/create-startup.dto';
import { UpdateStartupDto } from './dto/update-startup.dto';
import { Startup } from './entity/startup.entity';

import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';

@ApiTags('Startups')
@Controller('startups')
export class StartupsController {
  constructor(private readonly startupsService: StartupsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('startup', 'admin')
  @Get('me')
  @ApiOperation({ summary: 'Obter perfil da startup (usuário logado)' })
  @ApiOkResponse({ type: Startup })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  @ApiNotFoundResponse()
  getPerfil(@Request() req) {
    return this.startupsService.findMe(req.user.sub);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('startup', 'admin')
  @Patch('me')
  @ApiOperation({ summary: 'Atualizar perfil da startup (usuário logado)' })
  @ApiOkResponse({ type: Startup })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  updatePerfil(@Request() req, @Body() body: UpdateStartupDto) {
    return this.startupsService.updateMe(req.user.sub, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('startup', 'admin')
  @Post()
  @ApiOperation({ summary: 'Criar perfil da startup para o usuário logado' })
  @ApiCreatedResponse({ type: Startup })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  createPerfil(@Request() req, @Body() body: CreateStartupDto) {
    return this.startupsService.createForUser(req.user.sub, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('startup', 'admin')
  @Delete('me')
  @ApiOperation({ summary: 'Excluir (soft delete) perfil da startup do usuário logado' })
  @ApiNoContentResponse({ description: 'Perfil excluído (soft delete) com sucesso' })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  deleteSoft(@Request() req) {
    return this.startupsService.deleteMe(req.user.sub);
  }

  @Get('public')
  @ApiOperation({ summary: 'Listar startups públicas' })
  @ApiOkResponse({ type: Startup, isArray: true })
  listPublic() {
    return this.startupsService.findAllPublic();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter startup pública por ID' })
  @ApiOkResponse({ type: Startup })
  @ApiNotFoundResponse()
  getByIdPublic(@Param('id') id: string) {
    return this.startupsService.findPublicById(id);
  }
}