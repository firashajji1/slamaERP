import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function AffectationsPage() {
  const [roleGlobal, setRoleGlobal] = useState({ utilisateurId: '', roleGlobalId: '' });
  const [roleModule, setRoleModule] = useState({ utilisateurId: '', moduleMetierId: '', roleModuleId: '' });
  const queryClient = useQueryClient();
  const { data: utilisateurs } = useQuery({
    queryKey: ['utilisateurs-select'],
    queryFn: async () => (await api.get('/utilisateurs?page=1&limite=100')).data.donnees,
  });
  const { data: rolesGlobaux } = useQuery({
    queryKey: ['roles-globaux-select'],
    queryFn: async () => (await api.get('/autorisations/roles-globaux')).data,
  });
  const { data: modules } = useQuery({
    queryKey: ['modules-select-aff'],
    queryFn: async () => await api.get('/modules-metiers?page=1&limite=100').then((r) => r.data),
  });
  const { data: rolesModules } = useQuery({
    queryKey: ['roles-modules-select'],
    queryFn: async () => (await api.get('/autorisations/roles-modules')).data,
  });
  const { data: affectations } = useQuery({
    queryKey: ['affectations'],
    queryFn: async () => (await api.get('/autorisations/affectations-modules')).data,
  });
  const mutationRoleGlobal = useMutation({
    mutationFn: async () => api.post('/autorisations/affectations-role-global', roleGlobal),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ['affectations'] }),
  });
  const mutationRoleModule = useMutation({
    mutationFn: async () => api.post('/autorisations/affectations-modules', roleModule),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ['affectations'] }),
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <Card className="p-6">
        <h3 className="mb-5 text-lg font-semibold">Affectations d’accès</h3>
        <Table
          columns={['Utilisateur', 'Module', 'Rôle module', 'Actif']}
          rows={(affectations ?? []).map((item: any) => [
            item.utilisateur?.email ?? '-',
            item.moduleMetier?.nom ?? '-',
            item.roleModule?.nom ?? '-',
            item.actif ? 'Oui' : 'Non',
          ])}
        />
      </Card>
      <div className="space-y-6">
        <Card className="p-6">
          <h4 className="mb-4 font-semibold">Affecter un rôle global</h4>
          <div className="space-y-3">
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5" onChange={(e) => setRoleGlobal((c) => ({ ...c, utilisateurId: e.target.value }))}>
              <option value="">Utilisateur</option>
              {(utilisateurs ?? []).map((item: any) => <option key={item.id} value={item.id}>{item.email}</option>)}
            </select>
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5" onChange={(e) => setRoleGlobal((c) => ({ ...c, roleGlobalId: e.target.value }))}>
              <option value="">Rôle global</option>
              {(rolesGlobaux ?? []).map((item: any) => <option key={item.id} value={item.id}>{item.nom}</option>)}
            </select>
            <Button className="w-full" onClick={() => mutationRoleGlobal.mutate()}>Affecter</Button>
          </div>
        </Card>
        <Card className="p-6">
          <h4 className="mb-4 font-semibold">Affecter un module</h4>
          <div className="space-y-3">
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5" onChange={(e) => setRoleModule((c) => ({ ...c, utilisateurId: e.target.value }))}>
              <option value="">Utilisateur</option>
              {(utilisateurs ?? []).map((item: any) => <option key={item.id} value={item.id}>{item.email}</option>)}
            </select>
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5" onChange={(e) => setRoleModule((c) => ({ ...c, moduleMetierId: e.target.value }))}>
              <option value="">Module</option>
              {(modules ?? []).map((item: any) => <option key={item.id} value={item.id}>{item.nom}</option>)}
            </select>
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5" onChange={(e) => setRoleModule((c) => ({ ...c, roleModuleId: e.target.value }))}>
              <option value="">Rôle module</option>
              {(rolesModules ?? []).map((item: any) => <option key={item.id} value={item.id}>{item.nom}</option>)}
            </select>
            <Button className="w-full" onClick={() => mutationRoleModule.mutate()}>Affecter</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
