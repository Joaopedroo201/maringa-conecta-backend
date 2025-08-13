import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { InterestStatus } from '../../common/enums/interest-status.enum';

export class UpdateInteresseDto {
  @ApiProperty({ enum: InterestStatus, enumName: 'InterestStatus' })
  @IsEnum(InterestStatus)
  status: InterestStatus;
}