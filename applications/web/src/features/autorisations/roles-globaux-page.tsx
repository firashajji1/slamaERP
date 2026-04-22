import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Modal } from '../../components/ui/modal';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function RolesGlobauxPage() {
  const [ouvert, setOuvert] = useState(false);
  const [formulaire, setFormulaire] = useState({ code: '', nom: '', description: '' });
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['roles-globaux'],
    queryFn: async () => (await api.get('/autorisations/roles-globaux')).data,
  });

  const mutation = useMutation({
    mutationFn: async () => api.post('/autorisations/roles-globaux', formulaire),
    onSuccess: async () => {
      setOuvert(false);
      await queryClient.invalidateQueries({ queryKey: ['roles-globaux'] });
    },
  });

  return (
    <Card className="p-6">
      <div className="mb-5 flex items-end justify-between">
        <h3 className="text-lg font-semibold">Rôles globaux</h3>
        <Button onClick={() => setOuvert(true)}>Créer un rôle global</Button>
      </div>
      <Table
        columns={['Code', 'Nom', 'Description', 'Permissions']}
        rows={(data ?? []).map((item: any) => [
          item.code,
          item.nom,
          item.description ?? '-',
          item.permissions.length,
        ])}
      />
      <Modal ouvert={ouvert} onOpenChange={setOuvert} titre="Nouveau rôle global">
        <div className="grid gap-4">
          <Input label="Code" value={formulaire.code} onChange={(event) => setFormulaire((current) => ({ ...current, code: event.target.value }))} />
          <Input label="Nom" value={formulaire.nom} onChange={(event) => setFormulaire((current) => ({ ...current, nom: event.target.value }))} />
          <Input label="Description" value={formulaire.description} onChange={(event) => setFormulaire((current) => ({ ...current, description: event.target.value }))} />
          <div className="flex justify-end">
            <Button onClick={() => mutation.mutate()}>Créer</Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
