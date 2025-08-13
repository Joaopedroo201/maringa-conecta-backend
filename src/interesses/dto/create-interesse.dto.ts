import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { UserType } from '../../common/enums/user-type.enum';

export class CreateInteresseDto {
  @ApiProperty({ enum: UserType, enumName: 'UserType', description: 'Tipo do alvo do interesse' })
  @IsEnum(UserType)
  to_tipo: UserType;

  @ApiProperty({ format: 'uuid', description: 'ID da entidade alvo (empresa/startup/universidade)' })
  @IsUUID()
  to_id: string;

  @ApiPropertyOptional({ example: 'Podemos conversar sobre parceria?' })
  @IsOptional() @IsString()
  mensagem?: string;
}