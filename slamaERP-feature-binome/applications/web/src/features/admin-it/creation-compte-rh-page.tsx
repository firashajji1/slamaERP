import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { api } from '../../lib/api';
import type { CreationCompteRhResultat } from '../../types';

const schema = z.object({
  prenom: z.string().min(2, 'Le prénom est requis'),
  nom: z.string().min(2, 'Le nom est requis'),
  matricule: z.string().min(2, 'Le matricule est requis'),
  emailProfessionnel: z.string().email('Email professionnel invalide'),
  telephone: z.string().optional(),
  departement: z.string().min(2, 'Le département est requis'),
  poste: z.string().min(2, 'Le poste est requis'),
  identifiant: z.string().min(3, "L'identifiant est requis"),
  emailCompte: z.string().email('Email de connexion invalide'),
  motDePasseTemporaire: z.string().min(8, '8 caractères minimum'),
  moduleMetierId: z.string().uuid('Le module RH est requis'),
  roleModuleId: z.string().uuid('Le rôle RH est requis'),
  roleGlobalId: z.string().optional(),
  creerNotificationBienvenue: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

function extraireMessageErreur(erreur: unknown) {
  if (axios.isAxiosError(erreur)) {
    const message = erreur.response?.data?.erreur?.message;
    if (Array.isArray(message)) {
      return message.join(' ');
    }
    if (typeof message === 'string') {
      return message;
    }
  }

  return 'Une erreur serveur est survenue.';
}

export function CreationCompteRhPage() {
  const queryClient = useQueryClient();
  const [resultat, setResultat] = useState<CreationCompteRhResultat | null>(null);
  const [erreurServeur, setErreurServeur] = useState('');

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      prenom: '',
      nom: '',
      matricule: '',
      emailProfessionnel: '',
      telephone: '',
      departement: 'Ressources Humaines',
      poste: '',
      identifiant: '',
      emailCompte: '',
      motDePasseTemporaire: '',
      moduleMetierId: '',
      roleModuleId: '',
      roleGlobalId: '',
      creerNotificationBienvenue: true,
    },
  });

  const { data: modules } = useQuery({
    queryKey: ['modules-metiers-rh'],
    queryFn: async () => (await api.get('/modules-metiers?page=1&limite=100')).data,
  });

  const { data: rolesModules } = useQuery({
    queryKey: ['roles-modules-rh'],
    queryFn: async () => (await api.get('/autorisations/roles-modules')).data,
  });

  const { data: rolesGlobaux } = useQuery({
    queryKey: ['roles-globaux-rh'],
    queryFn: async () => (await api.get('/autorisations/roles-globaux')).data,
  });

  const moduleRh = (modules ?? []).find((item: any) => item.codeModule === 'RH');
  const rolesRh = (rolesModules ?? []).filter((item: any) => item.moduleMetier?.codeModule === 'RH');
  const rolesGlobauxActifs = (rolesGlobaux ?? []).filter((item: any) => item.actif);

  useEffect(() => {
    if (moduleRh && !form.getValues('moduleMetierId')) {
      form.setValue('moduleMetierId', moduleRh.id, { shouldValidate: true });
    }
  }, [form, moduleRh]);

  useEffect(() => {
    if (rolesRh.length > 0 && !form.getValues('roleModuleId')) {
      form.setValue('roleModuleId', rolesRh[0].id, { shouldValidate: true });
    }
  }, [form, rolesRh]);

  const mutation = useMutation({
    mutationFn: async (values: FormValues) =>
      (
        await api.post<CreationCompteRhResultat>('/utilisateurs/creation-complete-rh', {
          employe: {
            prenom: values.prenom,
            nom: values.nom,
            matricule: values.matricule,
            emailProfessionnel: values.emailProfessionnel,
            telephone: values.telephone || undefined,
            departement: values.departement,
            poste: values.poste,
          },
          compte: {
            identifiant: values.identifiant,
            email: values.emailCompte,
            motDePasseTemporaire: values.motDePasseTemporaire,
          },
          affectation: {
            moduleMetierId: values.moduleMetierId,
            roleModuleId: values.roleModuleId,
            roleGlobalId: values.roleGlobalId || undefined,
          },
          options: {
            creerNotificationBienvenue: values.creerNotificationBienvenue,
          },
        })
      ).data,
    onSuccess: async (data) => {
      setErreurServeur('');
      setResultat(data);
      form.reset({
        prenom: '',
        nom: '',
        matricule: '',
        emailProfessionnel: '',
        telephone: '',
        departement: 'Ressources Humaines',
        poste: '',
        identifiant: '',
        emailCompte: '',
        motDePasseTemporaire: '',
        moduleMetierId: moduleRh?.id ?? '',
        roleModuleId: rolesRh[0]?.id ?? '',
        roleGlobalId: '',
        creerNotificationBienvenue: true,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['utilisateurs'] }),
        queryClient.invalidateQueries({ queryKey: ['employes'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      ]);
    },
    onError: (error) => {
      setResultat(null);
      setErreurServeur(extraireMessageErreur(error));
    },
  });

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Admin IT</p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">Création complète d’un compte RH</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Cette page permet de créer un employé RH, son compte utilisateur, son affectation au
            module RH, son rôle RH, un rôle global optionnel et une notification de bienvenue.
          </p>
        </div>

        {!moduleRh ? (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Le module métier RH est introuvable. Vérifiez les données de référence en base.
          </div>
        ) : null}

        {rolesRh.length === 0 ? (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Aucun rôle de module RH n’est disponible. Créez d’abord un rôle module rattaché à RH.
          </div>
        ) : null}

        {erreurServeur ? (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {erreurServeur}
          </div>
        ) : null}

        <form className="space-y-8" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <section className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <h2 className="text-lg font-semibold text-slate-900">Section Employé</h2>
            </div>
            <Input label="Prénom" {...form.register('prenom')} error={form.formState.errors.prenom?.message} />
            <Input label="Nom" {...form.register('nom')} error={form.formState.errors.nom?.message} />
            <Input label="Matricule" {...form.register('matricule')} error={form.formState.errors.matricule?.message} />
            <Input
              label="Email professionnel"
              type="email"
              {...form.register('emailProfessionnel')}
              error={form.formState.errors.emailProfessionnel?.message}
            />
            <Input label="Téléphone" {...form.register('telephone')} error={form.formState.errors.telephone?.message} />
            <Input
              label="Département"
              {...form.register('departement')}
              error={form.formState.errors.departement?.message}
            />
            <div className="md:col-span-2">
              <Input label="Poste" {...form.register('poste')} error={form.formState.errors.poste?.message} />
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <h2 className="text-lg font-semibold text-slate-900">Section Compte utilisateur</h2>
            </div>
            <Input
              label="Identifiant"
              {...form.register('identifiant')}
              error={form.formState.errors.identifiant?.message}
            />
            <Input
              label="Email"
              type="email"
              {...form.register('emailCompte')}
              error={form.formState.errors.emailCompte?.message}
            />
            <div className="md:col-span-2">
              <Input
                label="Mot de passe temporaire"
                type="password"
                {...form.register('motDePasseTemporaire')}
                error={form.formState.errors.motDePasseTemporaire?.message}
              />
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <h2 className="text-lg font-semibold text-slate-900">Section Affectation RH</h2>
            </div>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Module RH</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm shadow-sm transition focus:border-primaire"
                {...form.register('moduleMetierId')}
              >
                <option value="">Sélectionner</option>
                {moduleRh ? <option value={moduleRh.id}>{moduleRh.nom}</option> : null}
              </select>
              {form.formState.errors.moduleMetierId?.message ? (
                <span className="text-xs text-rose-600">{form.formState.errors.moduleMetierId.message}</span>
              ) : null}
            </label>

            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Rôle RH</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm shadow-sm transition focus:border-primaire"
                {...form.register('roleModuleId')}
              >
                <option value="">Sélectionner</option>
                {rolesRh.map((role: any) => (
                  <option key={role.id} value={role.id}>
                    {role.nom} ({role.code})
                  </option>
                ))}
              </select>
              {form.formState.errors.roleModuleId?.message ? (
                <span className="text-xs text-rose-600">{form.formState.errors.roleModuleId.message}</span>
              ) : null}
            </label>

            <label className="md:col-span-2 block space-y-1.5 text-sm font-medium text-slate-700">
              <span>Rôle global optionnel</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm shadow-sm transition focus:border-primaire"
                {...form.register('roleGlobalId')}
              >
                <option value="">Aucun rôle global</option>
                {rolesGlobauxActifs.map((role: any) => (
                  <option key={role.id} value={role.id}>
                    {role.nom} ({role.code})
                  </option>
                ))}
              </select>
            </label>

            <label className="md:col-span-2 flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700">
              <input type="checkbox" {...form.register('creerNotificationBienvenue')} />
              Créer une notification de bienvenue
            </label>
          </section>

          <div className="flex justify-end">
            <Button disabled={mutation.isPending || !moduleRh || rolesRh.length === 0} type="submit">
              {mutation.isPending ? 'Création en cours...' : 'Créer le compte RH'}
            </Button>
          </div>
        </form>
      </Card>

      {resultat ? (
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-900">Résumé après création</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Employé créé</p>
              <p className="mt-2 text-base font-semibold text-slate-900">
                {resultat.employe.prenom} {resultat.employe.nom}
              </p>
              <p className="mt-1 text-sm text-slate-600">Matricule: {resultat.employe.matricule}</p>
              <p className="text-sm text-slate-600">Département: {resultat.employe.departement}</p>
              <p className="text-sm text-slate-600">Poste: {resultat.employe.poste}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Utilisateur créé</p>
              <p className="mt-2 text-base font-semibold text-slate-900">{resultat.utilisateur.nomUtilisateur}</p>
              <p className="mt-1 text-sm text-slate-600">Email: {resultat.utilisateur.email}</p>
              <p className="text-sm text-slate-600">Code: {resultat.utilisateur.codeUtilisateur}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Affectation RH</p>
              <p className="mt-2 text-base font-semibold text-slate-900">{resultat.affectationModule.module}</p>
              <p className="mt-1 text-sm text-slate-600">Rôle RH: {resultat.affectationModule.role ?? '-'}</p>
              <p className="text-sm text-slate-600">Code rôle: {resultat.affectationModule.codeRole ?? '-'}</p>
              <p className="text-sm text-slate-600">
                Rôle global: {resultat.affectationRoleGlobal?.role ?? 'Aucun'}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 md:col-span-2 xl:col-span-3">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Accès générés</p>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  Identifiant: <span className="font-semibold">{resultat.acces.identifiant}</span>
                </p>
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  Email: <span className="font-semibold">{resultat.acces.email}</span>
                </p>
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  Mot de passe temporaire:{' '}
                  <span className="font-semibold">{resultat.acces.motDePasseTemporaire}</span>
                </p>
              </div>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
