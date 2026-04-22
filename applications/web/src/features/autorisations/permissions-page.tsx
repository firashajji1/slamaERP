import { useQuery } from '@tanstack/react-query';

import { Card } from '../../components/ui/card';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function PermissionsPage() {
  const { data } = useQuery({
    queryKey: ['permissions'],
    queryFn: async () => (await api.get('/autorisations/permissions?page=1&limite=100')).data,
  });

  return (
    <Card className="p-6">
      <h3 className="mb-5 text-lg font-semibold">Permissions</h3>
      <Table
        columns={['Code', 'Module', 'Action', 'Description']}
        rows={(data ?? []).map((item: any) => [item.code, item.moduleCible, item.action, item.description ?? '-'])}
      />
    </Card>
  );
}
