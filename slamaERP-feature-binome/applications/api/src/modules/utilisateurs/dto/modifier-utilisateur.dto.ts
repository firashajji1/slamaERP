import { PartialType } from '@nestjs/swagger';

import { CreerUtilisateurDto } from './creer-utilisateur.dto';

export class ModifierUtilisateurDto extends PartialType(CreerUtilisateurDto) {}
