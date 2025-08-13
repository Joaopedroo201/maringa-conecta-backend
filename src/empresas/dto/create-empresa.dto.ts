import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreateEmpresaDto {
  @ApiProperty({ example: 'FADEC Tecnologia LTDA' })
  @IsString() @IsNotEmpty()
  razao_social: string;

  @ApiProperty({ example: 'FADEC Tech' })
  @IsString() @IsNotEmpty()
  nome_fantasia: string;

  @ApiProperty({ example: '12345678000199', description: 'Apenas dígitos (14)' })
  @IsString() @Length(14, 14)
  cnpj: string;

  @ApiProperty({ example: 'TI / Inovação' })
  @IsString() @IsNotEmpty()
  segmento_mercado: string;

  @ApiProperty({ example: 25 })
  @IsInt()
  numero_colaboradores: number;

  @ApiPropertyOptional({ example: 'Precisamos conectar com universidades da área de IA.' })
  @IsOptional() @IsString()
  necessidades?: string;

  @ApiPropertyOptional({ example: 'Empresa focada em soluções para agro 4.0' })
  @IsOptional() @IsString()
  descricao?: string;

  @ApiPropertyOptional({ example: 'https://empresa.com' })
  @IsOptional() @IsString()
  site?: string;

  @ApiPropertyOptional({ example: '44999998888', description: 'Apenas dígitos' })
  @IsOptional() @IsString()
  telefone?: string;

  @ApiPropertyOptional({ example: 'Maringá' })
  @IsOptional() @IsString()
  cidade?: string;

  @ApiPropertyOptional({ example: 'PR' })
  @IsOptional() @IsString() @MaxLength(2)
  estado?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional() @IsBoolean()
  publico?: boolean;
}