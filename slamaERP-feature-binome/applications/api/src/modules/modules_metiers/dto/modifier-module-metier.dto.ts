import { PartialType } from '@nestjs/swagger';

import { CreerModuleMetierDto } from './creer-module-metier.dto';

export class ModifierModuleMetierDto extends PartialType(CreerModuleMetierDto) {}
