import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Modal } from '../../components/ui/modal';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function RolesModulesPage() {
  const [ouvert, setOuvert] = useState(false);
  const [formulaire, setFormulaire] = useState({ moduleMetierId: '', code: '', nom: '', description: '' });
  const queryClient = useQueryClient();
  const { data: roles } = useQuery({
    queryKey: ['roles-modules'],
    queryFn: async () => (await api.get('/autorisations/roles-modules')).data,
  });
  const { data: modules } = useQuery({
    queryKey: ['modules-metiers-select'],
    queryFn: async () => (await api.get('/modules-metiers?page=1&limite=100')).data,
  });
  const mutation = useMutation({
    mutationFn: async () => api.post('/autorisations/roles-modules', formulaire),
    onSuccess: async () => {
      setOuvert(false);
      await queryClient.invalidateQueries({ queryKey: ['roles-modules'] });
    },
  });

  return (
    <Card className="p-6">
      <div className="mb-5 flex items-end justify-between">
        <h3 className="text-lg font-semibold">Rôles de module</h3>
        <Button onClick={() => setOuvert(true)}>Créer un rôle de module</Button>
      </div>
      <Table
        columns={['Code', 'Nom', 'Module', 'Permissions']}
        rows={(roles ?? []).map((item: any) => [
          item.code,
          item.nom,
          item.moduleMetier?.nom ?? '-',
          item.permissions.length,
        ])}
      />
      <Modal ouvert={ouvert} onOpenChange={setOuvert} titre="Nouveau rôle de module">
        <div className="grid gap-4">
          <label className="text-sm font-medium text-slate-700">
            Module
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"
              value={formulaire.moduleMetierId}
              onChange={(event) => setFormulaire((current) => ({ ...current, moduleMetierId: event.target.value }))}
            >
              <option value="">Sélectionner</option>
              {(modules ?? []).map((item: any) => (
                <option key={item.id} value={item.id}>
                  {item.nom}
                </option>
              ))}
            </select>
          </label>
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
