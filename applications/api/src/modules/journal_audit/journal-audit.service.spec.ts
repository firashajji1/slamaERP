import { JournalAuditService } from './journal-audit.service';

describe('JournalAuditService', () => {
  it('enregistre une entrée d’audit via Prisma', async () => {
    const create = jest.fn().mockResolvedValue({ id: 'audit-1' });
    const service = new JournalAuditService({
      journalAudit: { create },
    } as any);

    const resultat = await service.enregistrer({
      utilisateurId: 'user-1',
      action: 'POST',
      ressource: '/utilisateurs',
      details: { ok: true },
    });

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          utilisateurId: 'user-1',
          action: 'POST',
          ressource: '/utilisateurs',
        }),
      }),
    );
    expect(resultat).toEqual({ id: 'audit-1' });
  });
});
