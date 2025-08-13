import { Controller, Get, Query } from '@nestjs/common';
import { BuscarService } from './buscar.service';
import { BuscarDto } from './dto/buscar.dto';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Buscar')
@Controller('buscar')
export class BuscarController {
  constructor(private readonly service: BuscarService) {}

  @Get()
  @ApiOperation({ summary: 'Busca pública com filtros e paginação' })
  @ApiOkResponse({
    description: 'Resultados paginados',
    schema: {
      example: {
        page: 1,
        limit: 12,
        total: 42,
        totalPages: 4,
        items: [
          {
            id: 'uuid',
            tipo: 'empresa',
            nome: 'FADEC Tech',
            segmento: 'TI',
            cidade: 'Maringá',
            estado: 'PR',
            resumo: 'Empresa focada em...',
          }
        ]
      }
    }
  })
  buscar(@Query() query: BuscarDto) {
    return this.service.buscar(query);
  }
}