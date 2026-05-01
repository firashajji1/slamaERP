import { useQuery } from '@tanstack/react-query';

import { Card } from '../../components/ui/card';
import { api } from '../../lib/api';
import { useAuth } from '../authentification/auth-context';

export function DashboardPage() {
  const { utilisateur } = useAuth();
  const permissions = utilisateur?.permissions ?? [];
  const rolesModules = utilisateur?.rolesModules ?? [];

  const { data } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const [utilisateurs, employes, modules, notifications] = await Promise.all([
        permissions.includes('utilisateurs.lecture')
          ? api.get('/utilisateurs?page=1&limite=5').then((response) => response.data)
          : Promise.resolve(null),
        permissions.includes('employes.lecture')
          ? api.get('/employes?page=1&limite=5').then((response) => response.data)
          : Promise.resolve(null),
        permissions.includes('modules_metiers.lecture')
          ? api.get('/modules-metiers?page=1&limite=5').then((response) => response.data)
          : Promise.resolve(null),
        permissions.includes('notifications.lecture')
          ? api.get('/notifications?page=1&limite=5').then((response) => response.data)
          : Promise.resolve(null),
      ]);

      return { utilisateurs, employes, modules, notifications };
    },
    enabled:
      permissions.includes('utilisateurs.lecture') ||
      permissions.includes('employes.lecture') ||
      permissions.includes('modules_metiers.lecture') ||
      permissions.includes('notifications.lecture'),
  });

  const cartes = [
    { label: 'Utilisateurs', valeur: data?.utilisateurs?.total ?? data?.utilisateurs?.length ?? 0 },
    { label: 'Employés', valeur: data?.employes?.length ?? 0 },
    { label: 'Modules actifs', valeur: data?.modules?.length ?? 0 },
    { label: 'Notifications récentes', valeur: data?.notifications?.length ?? 0 },
  ];
  const moduleRh = rolesModules.find((item) => item.module === 'RH');

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cartes.map((carte) => (
          <Card className="p-5" key={carte.label}>
            <p className="text-sm text-slate-500">{carte.label}</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{carte.valeur}</p>
          </Card>
        ))}
      </section>
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-slate-900">Socle ERP prêt à étendre</h3>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Le tableau de bord s’adapte désormais aux droits réellement retournés par le profil utilisateur.
          Un utilisateur RH sans droits d’administration peut se connecter, charger son profil et accéder à
          son espace RH sans provoquer d’appels interdits sur les écrans d’admin.
        </p>
        {moduleRh ? (
          <div className="mt-4 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
            Accès RH détecté pour le rôle <span className="font-semibold">{moduleRh.role}</span>. L’espace RH
            est disponible dans le menu latéral.
          </div>
        ) : null}
      </Card>
    </div>
  );
}
