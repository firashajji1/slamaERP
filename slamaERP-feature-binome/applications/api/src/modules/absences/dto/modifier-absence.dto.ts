import { PartialType } from '@nestjs/swagger';

import { CreerAbsenceDto } from './creer-absence.dto';

export class ModifierAbsenceDto extends PartialType(CreerAbsenceDto) {}
