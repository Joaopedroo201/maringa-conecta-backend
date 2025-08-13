import { Controller, Get, Patch, Post, Delete, Body, UseGuards, Request, Param } from '@nestjs/common';
import { UniversidadesService } from './universidades.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateUniversidadeDto } from './dto/create-universidade.dto';
import { UpdateUniversidadeDto } from './dto/update-universidade.dto';
import { Universidade } from './entity/universidade.entity';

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

@ApiTags('Universidades')
@Controller('universidades')
export class UniversidadesController {
  constructor(private readonly universidadesService: UniversidadesService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('universidade', 'admin')
  @Get('me')
  @ApiOperation({ summary: 'Obter perfil da universidade (usuário logado)' })
  @ApiOkResponse({ type: Universidade })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  @ApiNotFoundResponse()
  getPerfil(@Request() req) {
    return this.universidadesService.findMe(req.user.sub);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('universidade', 'admin')
  @Patch('me')
  @ApiOperation({ summary: 'Atualizar perfil da universidade (usuário logado)' })
  @ApiOkResponse({ type: Universidade })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  updatePerfil(@Request() req, @Body() body: UpdateUniversidadeDto) {
    return this.universidadesService.updateMe(req.user.sub, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('universidade', 'admin')
  @Post()
  @ApiOperation({ summary: 'Criar perfil da universidade para o usuário logado' })
  @ApiCreatedResponse({ type: Universidade })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  createPerfil(@Request() req, @Body() body: CreateUniversidadeDto) {
    return this.universidadesService.createForUser(req.user.sub, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('universidade', 'admin')
  @Delete('me')
  @ApiOperation({ summary: 'Excluir (soft delete) perfil da universidade do usuário logado' })
  @ApiNoContentResponse({ description: 'Perfil excluído (soft delete) com sucesso' })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  deleteSoft(@Request() req) {
    return this.universidadesService.deleteMe(req.user.sub);
  }

  @Get('public')
  @ApiOperation({ summary: 'Listar universidades públicas' })
  @ApiOkResponse({ type: Universidade, isArray: true })
  listPublic() {
    return this.universidadesService.findAllPublic();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter universidade pública por ID' })
  @ApiOkResponse({ type: Universidade })
  @ApiNotFoundResponse()
  getByIdPublic(@Param('id') id: string) {
    return this.universidadesService.findPublicById(id);
  }
}