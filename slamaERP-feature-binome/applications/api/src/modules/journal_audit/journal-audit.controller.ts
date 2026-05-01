import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Permissions } from '../../commun/decorateurs/permissions.decorator';
import { PaginationDto } from '../../commun/dto/pagination.dto';
import { JournalAuditService } from './journal-audit.service';

@ApiTags('journal-audit')
@ApiBearerAuth()
@Controller('journal-audit')
export class JournalAuditController {
  constructor(private readonly journalAuditService: JournalAuditService) {}

  @Get()
  @Permissions('journal_audit.lecture')
  lister(@Query() query: PaginationDto) {
    return this.journalAuditService.lister(query);
  }
}
