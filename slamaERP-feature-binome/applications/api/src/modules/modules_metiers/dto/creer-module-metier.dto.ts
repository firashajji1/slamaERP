import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class CreerModuleMetierDto {
  @ApiProperty()
  @IsString()
  codeModule!: string;

  @ApiProperty()
  @IsString()
  nom!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: ['BROUILLON', 'ACTIF', 'INACTIF', 'ARCHIVE'] })
  @IsIn(['BROUILLON', 'ACTIF', 'INACTIF', 'ARCHIVE'])
  statut!: 'BROUILLON' | 'ACTIF' | 'INACTIF' | 'ARCHIVE';
}
