import { PartialType } from '@nestjs/swagger';

import { CreerDepartementDto } from './creer-departement.dto';

export class ModifierDepartementDto extends PartialType(CreerDepartementDto) {}
