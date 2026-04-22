import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function NotificationsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications?page=1&limite=30')).data,
  });
  const mutation = useMutation({
    mutationFn: async (id: string) => api.patch(`/notifications/${id}/lu`),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  return (
    <Card className="p-6">
      <h3 className="mb-5 text-lg font-semibold">Notifications</h3>
      <Table
        columns={['Titre', 'Message', 'État', 'Action']}
        rows={(data ?? []).map((item: any) => [
          item.titre,
          item.message,
          item.etat,
          <Button className="bg-slate-900 hover:bg-slate-800" key={item.id} onClick={() => mutation.mutate(item.id)}>
            Marquer lu
          </Button>,
        ])}
      />
    </Card>
  );
}
