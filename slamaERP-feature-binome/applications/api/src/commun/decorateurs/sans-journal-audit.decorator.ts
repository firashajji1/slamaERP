import { SetMetadata } from '@nestjs/common';

export const SANS_JOURNAL_AUDIT = 'sans-journal-audit';
export const SansJournalAudit = () => SetMetadata(SANS_JOURNAL_AUDIT, true);
