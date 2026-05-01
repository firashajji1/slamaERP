import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreerUtilisateurDto {
  @ApiProperty()
  @IsString()
  codeUtilisateur!: string;

  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  nomUtilisateur!: string;

  @ApiProperty()
  @IsString()
  prenom!: string;

  @ApiProperty()
  @IsString()
  nom!: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  motDePasse!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  telephone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}
