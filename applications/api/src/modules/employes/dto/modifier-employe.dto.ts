import { PartialType } from '@nestjs/swagger';

import { CreerEmployeDto } from './creer-employe.dto';

export class ModifierEmployeDto extends PartialType(CreerEmployeDto) {}
