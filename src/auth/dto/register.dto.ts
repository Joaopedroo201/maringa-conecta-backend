import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, MinLength, IsOptional, IsObject } from 'class-validator';
import { UserType } from 'src/common/enums/user-type.enum';

export class RegisterDto {
  @ApiProperty({ example: 'João Pedro' })
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'joao@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '123456', minLength: 6 })
  @MinLength(6)
  senha: string;

  @ApiProperty({ enum: UserType, enumName: 'UserType', example: UserType.EMPRESA })
  @IsEnum(UserType) // 'empresa' | 'startup' | 'universidade' | 'admin'
  tipo: UserType;

  // Dicas de shape via example (evita dependência cruzada com DTOs dos módulos)
  @ApiPropertyOptional({
    description: 'Apenas quando tipo = empresa',
    example: {
      razao_social: 'FADEC Tecnologia LTDA',
      nome_fantasia: 'FADEC Tech',
      cnpj: '12345678000199',
      segmento_mercado: 'TI',
      numero_colaboradores: 25,
      cidade: 'Maringá',
      estado: 'PR',
      site: 'https://empresa.com',
      telefone: '44999998888',
      necessidades: 'Conectar com universidades de IA',
      descricao: 'Soluções para agro 4.0',
      publico: true
    }
  })
  @IsOptional() @IsObject()
  empresa?: any;

  @ApiPropertyOptional({
    description: 'Apenas quando tipo = startup',
    example: {
      nome_startup: 'Minha Startup',
      cnpj: '12345678000199',
      segmento_mercado: 'AgroTech',
      numero_colaboradores: 8,
      cidade: 'Maringá',
      estado: 'PR',
      site: 'https://startup.com',
      telefone: '44999998888',
      descricao_solucao: 'Plataforma que otimiza irrigação via IA',
      cases: 'Case A; Case B',
      publico: true
    }
  })
  @IsOptional() @IsObject()
  startup?: any;

  @ApiPropertyOptional({
    description: 'Apenas quando tipo = universidade',
    example: {
      nome_universidade: 'Universidade Estadual de Maringá',
      cnpj: '12345678000199',
      cidade: 'Maringá',
      estado: 'PR',
      site: 'https://uem.br',
      telefone: '4433332222',
      laboratorios_disponiveis: 'Laboratório de IA; Laboratório de Robótica',
      publico: true
    }
  })
  @IsOptional() @IsObject()
  universidade?: any;
}