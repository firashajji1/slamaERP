import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { useAuth } from './auth-context';

const schema = z.object({
  identifiant: z.string().min(3, 'Identifiant requis'),
  motDePasse: z.string().min(8, 'Mot de passe trop court'),
});

type Valeurs = z.infer<typeof schema>;

export function ConnexionPage() {
  const { utilisateur, connexion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm<Valeurs>({
    resolver: zodResolver(schema),
    defaultValues: { identifiant: 'adminit@slamaerp.local', motDePasse: 'SlamaERP@2026' },
  });

  if (utilisateur) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-10">
      <Card className="w-full max-w-md border-white/70 bg-white/90 p-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primaire">slamaERP</p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900">Connexion sécurisée</h1>
          <p className="mt-2 text-sm text-slate-600">
            ERP modulaire pour la gestion des accès, des collaborateurs et des modules métiers.
          </p>
        </div>

        <form
          className="space-y-4"
          onSubmit={form.handleSubmit(async (values) => {
            await connexion(values.identifiant, values.motDePasse);
            navigate((location.state as { from?: string } | null)?.from ?? '/');
          })}
        >
          <Input label="Identifiant" {...form.register('identifiant')} error={form.formState.errors.identifiant?.message} />
          <Input
            label="Mot de passe"
            type="password"
            {...form.register('motDePasse')}
            error={form.formState.errors.motDePasse?.message}
          />
          <Button className="w-full" disabled={form.formState.isSubmitting} type="submit">
            {form.formState.isSubmitting ? 'Connexion...' : 'Se connecter'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
