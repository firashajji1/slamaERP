import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function IAPage() {
  const [modele, setModele] = useState({ code: '', nom: '', version: '', type: 'classification', etat: 'ACTIF' });
  const [prediction, setPrediction] = useState({ moduleMetierId: '', donnees: '{"exemple":true}' });
  const queryClient = useQueryClient();
  const { data: modeles } = useQuery({ queryKey: ['ia-modeles'], queryFn: async () => (await api.get('/ia/modeles')).data });
  const { data: historiques } = useQuery({ queryKey: ['ia-predictions'], queryFn: async () => (await api.get('/ia/predictions')).data });
  const { data: modules } = useQuery({
    queryKey: ['ia-modules-select'],
    queryFn: async () => (await api.get('/modules-metiers?page=1&limite=100')).data,
  });

  const creerModele = useMutation({
    mutationFn: async () => api.post('/ia/modeles', modele),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ['ia-modeles'] }),
  });

  const lancerPrediction = useMutation({
    mutationFn: async () =>
      api.post('/ia/predictions', { moduleMetierId: prediction.moduleMetierId, donnees: JSON.parse(prediction.donnees) }),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ['ia-predictions'] }),
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-6">
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-semibold">Modèles IA</h3>
          <div className="grid gap-3">
            <Input label="Code" value={modele.code} onChange={(e) => setModele((c) => ({ ...c, code: e.target.value }))} />
            <Input label="Nom" value={modele.nom} onChange={(e) => setModele((c) => ({ ...c, nom: e.target.value }))} />
            <Input label="Version" value={modele.version} onChange={(e) => setModele((c) => ({ ...c, version: e.target.value }))} />
            <Input label="Type" value={modele.type} onChange={(e) => setModele((c) => ({ ...c, type: e.target.value }))} />
            <Button onClick={() => creerModele.mutate()}>Créer le modèle</Button>
          </div>
          <Table
            columns={['Code', 'Nom', 'Version', 'État']}
            rows={(modeles ?? []).map((item: any) => [item.code, item.nom, item.version, item.etat])}
          />
        </Card>
        <Card className="p-6">
          <h3 className="mb-4 text-lg font-semibold">Lancer une prédiction</h3>
          <div className="space-y-3">
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5" onChange={(e) => setPrediction((c) => ({ ...c, moduleMetierId: e.target.value }))}>
              <option value="">Module métier</option>
              {(modules ?? []).map((item: any) => <option key={item.id} value={item.id}>{item.nom}</option>)}
            </select>
            <label className="block text-sm font-medium text-slate-700">
              Données d’entrée JSON
              <textarea className="mt-1 min-h-32 w-full rounded-xl border border-slate-200 px-3 py-2.5" value={prediction.donnees} onChange={(e) => setPrediction((c) => ({ ...c, donnees: e.target.value }))} />
            </label>
            <Button onClick={() => lancerPrediction.mutate()}>Prédire</Button>
          </div>
        </Card>
      </div>
      <Card className="p-6">
        <h3 className="mb-4 text-lg font-semibold">Historique des prédictions</h3>
        <Table
          columns={['Date', 'Module', 'Utilisateur', 'Score']}
          rows={(historiques ?? []).map((item: any) => [
            new Date(item.creeLe).toLocaleString(),
            item.moduleMetier?.nom ?? '-',
            item.utilisateur?.email ?? '-',
            item.scoreConfiance,
          ])}
        />
      </Card>
    </div>
  );
}
