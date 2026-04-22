import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Modal } from '../../components/ui/modal';
import { Table } from '../../components/ui/table';
import { api } from '../../lib/api';

const schema = z.object({
  codeUtilisateur: z.string().min(3),
  email: z.string().email(),
  nomUtilisateur: z.string().min(3),
  prenom: z.string().min(2),
  nom: z.string().min(2),
  motDePasse: z.string().min(8),
  telephone: z.string().optional(),
});

export function UtilisateursPage() {
  const [recherche, setRecherche] = useState('');
  const [ouvert, setOuvert] = useState(false);
  const queryClient = useQueryClient();
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const { data } = useQuery({
    queryKey: ['utilisateurs', recherche],
    queryFn: async () => (await api.get(`/utilisateurs?page=1&limite=20&recherche=${recherche}`)).data,
  });

  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => api.post('/utilisateurs', values),
    onSuccess: async () => {
      setOuvert(false);
      form.reset();
      await queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
    },
  });

  return (
    <Card className="p-6">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Input label="Recherche" value={recherche} onChange={(event) => setRecherche(event.target.value)} />
        <Button onClick={() => setOuvert(true)}>Nouvel utilisateur</Button>
      </div>
      <Table
        columns={['Code', 'Nom', 'Email', 'Compte', 'Statut', 'Actions']}
        rows={(data?.donnees ?? []).map((item: any) => [
          item.codeUtilisateur,
          `${item.prenom} ${item.nom}`,
          item.email,
          item.nomUtilisateur,
          item.actif ? 'Actif' : 'Inactif',
          <button className="text-rose-600" key="delete" onClick={() => void api.delete(`/utilisateurs/${item.id}`)}>
            Supprimer
          </button>,
        ])}
      />

      <Modal ouvert={ouvert} onOpenChange={setOuvert} titre="Créer un utilisateur">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <Input label="Code" {...form.register('codeUtilisateur')} error={form.formState.errors.codeUtilisateur?.message} />
          <Input label="Nom utilisateur" {...form.register('nomUtilisateur')} error={form.formState.errors.nomUtilisateur?.message} />
          <Input label="Prénom" {...form.register('prenom')} error={form.formState.errors.prenom?.message} />
          <Input label="Nom" {...form.register('nom')} error={form.formState.errors.nom?.message} />
          <Input label="Email" {...form.register('email')} error={form.formState.errors.email?.message} />
          <Input label="Téléphone" {...form.register('telephone')} error={form.formState.errors.telephone?.message} />
          <div className="md:col-span-2">
            <Input label="Mot de passe" type="password" {...form.register('motDePasse')} error={form.formState.errors.motDePasse?.message} />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button type="submit">Enregistrer</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
