import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';

import { SANS_JOURNAL_AUDIT } from '../decorateurs/sans-journal-audit.decorator';
import { JournalAuditService } from '../../modules/journal_audit/journal-audit.service';

@Injectable()
export class JournalAuditInterceptor implements NestInterceptor {
  constructor(
    private readonly journalAuditService: JournalAuditService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const requete = context.switchToHttp().getRequest();
    const ignorerJournalAudit = this.reflector.getAllAndOverride<boolean>(SANS_JOURNAL_AUDIT, [
      context.getHandler(),
      context.getClass(),
    ]);

    return next.handle().pipe(
      tap(async () => {
        if (!requete.user || requete.method === 'GET' || ignorerJournalAudit) {
          return;
        }

        await this.journalAuditService.enregistrer({
          utilisateurId: requete.user.sub,
          action: requete.method,
          ressource: requete.route?.path ?? requete.url,
          ressourceId: requete.params?.id,
          details: requete.body,
          adresseIp: requete.ip,
          agentUtilisateur: requete.headers['user-agent'],
        });
      }),
    );
  }
}
