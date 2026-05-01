import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { PaginationDto } from '../../../commun/dto/pagination.dto';

export class ListerFournisseursDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  actif?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ville?: string;
}
