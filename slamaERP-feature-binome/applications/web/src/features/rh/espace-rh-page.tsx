import { Card } from '../../components/ui/card';
import { useAuth } from '../authentification/auth-context';

export function EspaceRhPage() {
  const { utilisateur } = useAuth();
  const rolesRh = (utilisateur?.rolesModules ?? []).filter((item) => item.module === 'RH');

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Module métier</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Espace RH</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Cet écran est affiché uniquement si le profil authentifié, chargé depuis
          <code className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs">/authentification/profil</code>,
          contient le module <strong>RH</strong> et un rôle de module actif.
        </p>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900">Profil RH détecté</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Utilisateur</p>
            <p className="mt-2 text-base font-semibold text-slate-900">
              {utilisateur?.prenom} {utilisateur?.nom}
            </p>
            <p className="mt-1 text-sm text-slate-600">Compte: {utilisateur?.nomUtilisateur}</p>
            <p className="text-sm text-slate-600">Email: {utilisateur?.email}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Rôle RH</p>
            {rolesRh.map((item, index) => (
              <p className="mt-2 text-sm text-slate-700" key={`${item.module}-${item.role}-${index}`}>
                Module {item.module} : <span className="font-semibold">{item.role ?? 'sans rôle'}</span>
              </p>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
