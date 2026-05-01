import { useQuery } from '@tanstack/react-query';

import { Card } from '../../components/ui/card';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function JournalAuditPage() {
  const { data } = useQuery({
    queryKey: ['journal-audit'],
    queryFn: async () => (await api.get('/journal-audit?page=1&limite=50')).data,
  });

  return (
    <Card className="p-6">
      <h3 className="mb-5 text-lg font-semibold">Journal d’audit</h3>
      <Table
        columns={['Date', 'Action', 'Ressource', 'Utilisateur']}
        rows={(data ?? []).map((item: any) => [
          new Date(item.creeLe).toLocaleString(),
          item.action,
          item.ressource,
          item.utilisateur?.email ?? '-',
        ])}
      />
    </Card>
  );
}
