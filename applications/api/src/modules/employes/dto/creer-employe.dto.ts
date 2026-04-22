import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreerEmployeDto {
  @ApiProperty()
  @IsString()
  code!: string;

  @ApiProperty()
  @IsString()
  matricule!: string;

  @ApiProperty()
  @IsString()
  prenom!: string;

  @ApiProperty()
  @IsString()
  nom!: string;

  @ApiProperty()
  @IsString()
  poste!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  utilisateurId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  departementId?: string;
}
