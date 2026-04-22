import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Modal } from '../../components/ui/modal';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

export function EmployesPage() {
  const [ouvert, setOuvert] = useState(false);
  const [recherche, setRecherche] = useState('');
  const [formulaire, setFormulaire] = useState({ code: '', matricule: '', prenom: '', nom: '', poste: '' });
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['employes', recherche],
    queryFn: async () => (await api.get(`/employes?page=1&limite=20&recherche=${recherche}`)).data,
  });

  const mutation = useMutation({
    mutationFn: async () => api.post('/employes', formulaire),
    onSuccess: async () => {
      setOuvert(false);
      setFormulaire({ code: '', matricule: '', prenom: '', nom: '', poste: '' });
      await queryClient.invalidateQueries({ queryKey: ['employes'] });
    },
  });

  return (
    <Card className="p-6">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Input label="Recherche" value={recherche} onChange={(event) => setRecherche(event.target.value)} />
        <Button onClick={() => setOuvert(true)}>Nouvel employé</Button>
      </div>
      <Table
        columns={['Matricule', 'Nom', 'Poste', 'Département', 'Utilisateur']}
        rows={(data ?? []).map((item: any) => [
          item.matricule,
          `${item.prenom} ${item.nom}`,
          item.poste,
          item.departement?.nom ?? '-',
          item.utilisateur?.email ?? '-',
        ])}
      />
      <Modal ouvert={ouvert} onOpenChange={setOuvert} titre="Créer un employé">
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ['code', 'Code'],
            ['matricule', 'Matricule'],
            ['prenom', 'Prénom'],
            ['nom', 'Nom'],
            ['poste', 'Poste'],
          ].map(([cle, label]) => (
            <Input
              key={cle}
              label={label}
              value={(formulaire as Record<string, string>)[cle]}
              onChange={(event) => setFormulaire((courant) => ({ ...courant, [cle]: event.target.value }))}
            />
          ))}
          <div className="md:col-span-2 flex justify-end">
            <Button onClick={() => mutation.mutate()}>Enregistrer</Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
