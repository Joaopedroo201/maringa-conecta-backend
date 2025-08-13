import { Controller, Get, Patch, Post, Delete, Body, UseGuards, Request, Param } from '@nestjs/common';
import { EmpresasService } from './empresas.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateEmpresaDto } from './dto/create-empresa.dto';
import { UpdateEmpresaDto } from './dto/update-empresa.dto';
import { Empresa } from './entity/empresa.entity';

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

@ApiTags('Empresas')
@Controller('empresas')
export class EmpresasController {
  constructor(private readonly empresasService: EmpresasService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('empresa', 'admin')
  @Get('me')
  @ApiOperation({ summary: 'Obter perfil da empresa (usuário logado)' })
  @ApiOkResponse({ type: Empresa })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  @ApiNotFoundResponse()
  getPerfil(@Request() req) {
    return this.empresasService.findMe(req.user.sub);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('empresa', 'admin')
  @Patch('me')
  @ApiOperation({ summary: 'Atualizar perfil da empresa (usuário logado)' })
  @ApiOkResponse({ type: Empresa })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  updatePerfil(@Request() req, @Body() body: UpdateEmpresaDto) {
    return this.empresasService.updateMe(req.user.sub, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('empresa', 'admin')
  @Post()
  @ApiOperation({ summary: 'Criar perfil da empresa para o usuário logado' })
  @ApiCreatedResponse({ type: Empresa })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  createPerfil(@Request() req, @Body() body: CreateEmpresaDto) {
    return this.empresasService.createForUser(req.user.sub, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT')
  @Roles('empresa', 'admin')
  @Delete('me')
  @ApiOperation({ summary: 'Excluir (soft delete) perfil da empresa do usuário logado' })
  @ApiNoContentResponse({ description: 'Perfil excluído (soft delete) com sucesso' })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  deleteSoft(@Request() req) {
    return this.empresasService.deleteMe(req.user.sub);
  }

  @Get('public')
  @ApiOperation({ summary: 'Listar empresas públicas' })
  @ApiOkResponse({ type: Empresa, isArray: true })
  listPublic() {
    return this.empresasService.findAllPublic();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter empresa pública por ID' })
  @ApiOkResponse({ type: Empresa })
  @ApiNotFoundResponse()
  getByIdPublic(@Param('id') id: string) {
    return this.empresasService.findPublicById(id);
  }
}