import { LogOut } from 'lucide-react';

import { useAuth } from '../../features/authentification/auth-context';
import { Button } from '../ui/button';

export function Topbar() {
  const { utilisateur, deconnexion } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-slate-200/80 bg-white/80 px-6 py-4 backdrop-blur">
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Tableau de bord</p>
        <h2 className="text-xl font-semibold text-slate-900">
          {utilisateur?.prenom} {utilisateur?.nom}
        </h2>
      </div>
      <Button className="gap-2 bg-slate-900 hover:bg-slate-800" onClick={() => void deconnexion()}>
        <LogOut size={16} />
        Déconnexion
      </Button>
    </header>
  );
}
