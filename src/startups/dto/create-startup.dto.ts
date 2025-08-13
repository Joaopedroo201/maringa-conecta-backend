import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreateStartupDto {
  @ApiProperty({ example: 'Minha Startup' })
  @IsString() @IsNotEmpty()
  nome_startup: string;

  @ApiPropertyOptional({ example: '12345678000199', description: 'Apenas dígitos (opcional)' })
  @IsOptional() @IsString() @Length(14, 14)
  cnpj?: string;

  @ApiProperty({ example: 'AgroTech' })
  @IsString() @IsNotEmpty()
  segmento_mercado: string;

  @ApiProperty({ example: 8 })
  @IsInt()
  numero_colaboradores: number;

  @ApiPropertyOptional({ example: 'Case A; Case B' })
  @IsOptional() @IsString()
  cases?: string;

  @ApiProperty({ example: 'Plataforma que otimiza irrigação via IA' })
  @IsString() @IsNotEmpty()
  descricao_solucao: string;

  @ApiPropertyOptional({ example: 'https://startup.com' })
  @IsOptional() @IsString()
  site?: string;

  @ApiPropertyOptional({ example: '44999998888' })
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