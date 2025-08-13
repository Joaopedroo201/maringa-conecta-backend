import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, Request, UseGuards,
} from '@nestjs/common';
import { InteressesService } from './interesses.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserType } from '../common/enums/user-type.enum';
import { InterestStatus } from '../common/enums/interest-status.enum';
import { CreateInteresseDto } from './dto/create-interesse.dto';
import { UpdateInteresseDto } from './dto/update-interesse.dto';
import {
  ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags, ApiCreatedResponse, ApiNoContentResponse, ApiQuery, ApiUnauthorizedResponse, ApiForbiddenResponse, ApiNotFoundResponse,
} from '@nestjs/swagger';
import { Interesse } from './entity/interesse.entity';

@ApiTags('Interesses')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('interesses')
export class InteressesController {
  constructor(private readonly service: InteressesService) {}

  @Post()
  @ApiOperation({ summary: 'Criar interesse (do usuário logado → alvo)' })
  @ApiCreatedResponse({ type: Interesse })
  @ApiUnauthorizedResponse()
  create(@Request() req, @Body() body: CreateInteresseDto) {
    return this.service.create(req.user.sub, req.user.tipo, body);
  }

  @Get('me/outgoing')
  @ApiOperation({ summary: 'Listar interesses enviados (do logado)' })
  @ApiOkResponse({ type: Interesse, isArray: true })
  myOutgoing(@Request() req) {
    return this.service.listOutgoing(req.user.sub, req.user.tipo);
  }

  @Get('me/incoming')
  @ApiOperation({ summary: 'Listar interesses recebidos (para o logado)' })
  @ApiOkResponse({ type: Interesse, isArray: true })
  myIncoming(@Request() req) {
    return this.service.listIncoming(req.user.sub, req.user.tipo);
  }

  @Patch(':id/aceitar')
  @ApiOperation({ summary: 'Aceitar interesse (somente alvo)' })
  @ApiOkResponse({ type: Interesse })
  @ApiForbiddenResponse() @ApiNotFoundResponse()
  accept(@Request() req, @Param('id') id: string) {
    const dto: UpdateInteresseDto = { status: InterestStatus.ACEITO };
    return this.service.updateStatus(req.user.sub, req.user.tipo, id, dto);
  }

  @Patch(':id/recusar')
  @ApiOperation({ summary: 'Recusar interesse (somente alvo)' })
  @ApiOkResponse({ type: Interesse })
  @ApiForbiddenResponse() @ApiNotFoundResponse()
  refuse(@Request() req, @Param('id') id: string) {
    const dto: UpdateInteresseDto = { status: InterestStatus.RECUSADO };
    return this.service.updateStatus(req.user.sub, req.user.tipo, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover interesse (autor ou alvo) – soft delete' })
  @ApiNoContentResponse({ description: 'Interesse removido (soft delete)' })
  @ApiForbiddenResponse() @ApiNotFoundResponse()
  remove(@Request() req, @Param('id') id: string) {
    return this.service.remove(req.user.sub, req.user.tipo, id);
  }

  @Get('check')
  @ApiOperation({ summary: 'Verificar se já existe interesse do logado → alvo' })
  @ApiOkResponse({
    schema: {
      example: { exists: true, id: 'uuid', status: 'pendente' }
    }
  })
  @ApiQuery({ name: 'to_tipo', enum: UserType, required: true })
  @ApiQuery({ name: 'to_id', type: 'string', required: true, description: 'UUID do alvo' })
  check(@Request() req, @Query('to_tipo') to_tipo: UserType, @Query('to_id') to_id: string) {
    return this.service.check(req.user.sub, req.user.tipo, to_tipo, to_id);
  }
}