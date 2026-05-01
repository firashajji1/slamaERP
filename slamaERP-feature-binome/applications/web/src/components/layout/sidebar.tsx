import { Bell, BrainCircuit, ClipboardList, Grid2x2, KeyRound, ShieldCheck, Users, UserSquare2 } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { cn } from '../../lib/utils';
import { useAuth } from '../../features/authentification/auth-context';

const navigation = [
  { to: '/', label: 'Dashboard', permission: '', icon: Grid2x2 },
  { to: '/utilisateurs', label: 'Utilisateurs', permission: 'utilisateurs.lecture', icon: Users },
  { to: '/employes', label: 'Employés', permission: 'employes.lecture', icon: UserSquare2 },
  { to: '/modules-metiers', label: 'Modules métiers', permission: 'modules_metiers.lecture', icon: Grid2x2 },
  { to: '/roles-globaux', label: 'Rôles globaux', permission: 'autorisations.lecture', icon: ShieldCheck },
  { to: '/roles-modules', label: 'Rôles de module', permission: 'autorisations.lecture', icon: ShieldCheck },
  { to: '/permissions', label: 'Permissions', permission: 'autorisations.lecture', icon: KeyRound },
  { to: '/affectations', label: 'Affectations', permission: 'autorisations.lecture', icon: ClipboardList },
  { to: '/journal-audit', label: 'Journal audit', permission: 'journal_audit.lecture', icon: ClipboardList },
  { to: '/notifications', label: 'Notifications', permission: 'notifications.lecture', icon: Bell },
  { to: '/ia', label: 'IA', permission: 'ia.lecture', icon: BrainCircuit },
];

export function Sidebar() {
  const { utilisateur } = useAuth();
  const permissions = utilisateur?.permissions ?? [];
  const rolesModules = utilisateur?.rolesModules ?? [];
  const visible = navigation.filter((item) => !item.permission || permissions.includes(item.permission));
  const afficherCreationRh = [
    'utilisateurs.creation',
    'employes.creation',
    'autorisations.modification',
  ].every((permission) => permissions.includes(permission));
  const afficherEspaceRh = rolesModules.some((item) => item.module === 'RH' && item.role);

  return (
    <aside className="hidden w-72 flex-col border-r border-white/60 bg-slate-950 px-6 py-8 text-slate-100 lg:flex">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-teal-300">ERP</p>
        <h1 className="mt-3 text-2xl font-semibold">slamaERP</h1>
      </div>
      <nav className="mt-10 space-y-2">
        {afficherCreationRh ? (
          <NavLink
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/8 hover:text-white',
                isActive && 'bg-white/10 text-white',
              )
            }
            to="/admin-it/creation-compte-rh"
          >
            <Users size={18} />
            Création compte RH
          </NavLink>
        ) : null}
        {afficherEspaceRh ? (
          <NavLink
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/8 hover:text-white',
                isActive && 'bg-white/10 text-white',
              )
            }
            to="/rh"
          >
            <UserSquare2 size={18} />
            Espace RH
          </NavLink>
        ) : null}
        {visible.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/8 hover:text-white',
                  isActive && 'bg-white/10 text-white',
                )
              }
              key={item.to}
              to={item.to}
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
