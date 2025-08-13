import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

type Tipo = 'empresa' | 'startup' | 'universidade';

export class BuscarDto {
  @ApiPropertyOptional({ description: 'Busca textual (nome, descrição, etc.)', example: 'IA' })
  @IsOptional() @IsString()
  q?: string;

  @ApiPropertyOptional({ enum: ['empresa','startup','universidade'], description: 'Filtrar por tipo' })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsIn(['empresa','startup','universidade'], { message: 'tipo deve ser empresa|startup|universidade' })
  tipo?: Tipo;

  @ApiPropertyOptional({ example: 'Agro' })
  @IsOptional() @IsString()
  segmento?: string;

  @ApiPropertyOptional({ example: 'Maringá' })
  @IsOptional() @IsString()
  cidade?: string;

  @ApiPropertyOptional({ example: 'PR' })
  @IsOptional() @IsString()
  estado?: string;

  @ApiPropertyOptional({ example: 1, minimum: 1, default: 1 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 12, minimum: 1, default: 12 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  limit?: number = 12;
}