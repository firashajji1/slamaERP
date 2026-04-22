import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Modal } from '../../components/ui/modal';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function ModulesMetiersPage() {
  const [ouvert, setOuvert] = useState(false);
  const [formulaire, setFormulaire] = useState({ codeModule: '', nom: '', description: '', statut: 'ACTIF' });
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['modules-metiers'],
    queryFn: async () => (await api.get('/modules-metiers?page=1&limite=20')).data,
  });

  const mutation = useMutation({
    mutationFn: async () => api.post('/modules-metiers', formulaire),
    onSuccess: async () => {
      setOuvert(false);
      await queryClient.invalidateQueries({ queryKey: ['modules-metiers'] });
    },
  });

  return (
    <Card className="p-6">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h3 className="text-lg font-semibold">Modules métiers</h3>
        <Button onClick={() => setOuvert(true)}>Ajouter un module</Button>
      </div>
      <Table
        columns={['Code', 'Nom', 'Description', 'Statut']}
        rows={(data ?? []).map((item: any) => [
          item.codeModule,
          item.nom,
          item.description ?? '-',
          <Badge key={item.id}>{item.statut}</Badge>,
        ])}
      />
      <Modal ouvert={ouvert} onOpenChange={setOuvert} titre="Créer un module métier">
        <div className="grid gap-4">
          <Input label="Code module" value={formulaire.codeModule} onChange={(event) => setFormulaire((current) => ({ ...current, codeModule: event.target.value }))} />
          <Input label="Nom" value={formulaire.nom} onChange={(event) => setFormulaire((current) => ({ ...current, nom: event.target.value }))} />
          <Input label="Description" value={formulaire.description} onChange={(event) => setFormulaire((current) => ({ ...current, description: event.target.value }))} />
          <Input label="Statut" value={formulaire.statut} onChange={(event) => setFormulaire((current) => ({ ...current, statut: event.target.value }))} />
          <div className="flex justify-end">
            <Button onClick={() => mutation.mutate()}>Créer</Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
