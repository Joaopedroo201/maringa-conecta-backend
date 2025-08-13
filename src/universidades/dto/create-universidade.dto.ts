import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreateUniversidadeDto {
  @ApiProperty({ example: 'Universidade Estadual de Maringá' })
  @IsString() @IsNotEmpty()
  nome_universidade: string;

  @ApiPropertyOptional({ example: '12345678000199', description: 'Apenas dígitos (opcional)' })
  @IsOptional() @IsString() @Length(14, 14)
  cnpj?: string;

  @ApiProperty({ example: 'Laboratório de IA; Laboratório de Robótica' })
  @IsString() @IsNotEmpty()
  laboratorios_disponiveis: string;

  @ApiPropertyOptional({ example: 'https://uem.br' })
  @IsOptional() @IsString()
  site?: string;

  @ApiPropertyOptional({ example: '4433332222' })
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