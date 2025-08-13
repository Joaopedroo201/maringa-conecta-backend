import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength } from 'class-validator';

export class ResetDto {
  @ApiProperty({ description: 'Token recebido no link de redefinição' })
  @IsNotEmpty()
  token: string;

  @ApiProperty({ example: 'novaSenha123', minLength: 6 })
  @MinLength(6)
  novaSenha: string;
}