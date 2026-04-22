import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

import { JournalAuditService } from '../../modules/journal_audit/journal-audit.service';

@Injectable()
export class JournalAuditInterceptor implements NestInterceptor {
  constructor(private readonly journalAuditService: JournalAuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const requete = context.switchToHttp().getRequest();

    return next.handle().pipe(
      tap(async () => {
        if (!requete.user || requete.method === 'GET') {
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
