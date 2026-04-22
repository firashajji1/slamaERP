import { useQuery } from '@tanstack/react-query';

import { Card } from '../../components/ui/card';
import { api } from '../../lib/api';

export function DashboardPage() {
  const { data } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const [utilisateurs, employes, modules, notifications] = await Promise.all([
        api.get('/utilisateurs?page=1&limite=5'),
        api.get('/employes?page=1&limite=5'),
        api.get('/modules-metiers?page=1&limite=5'),
        api.get('/notifications?page=1&limite=5'),
      ]);
      return {
        utilisateurs: utilisateurs.data,
        employes: employes.data,
        modules: modules.data,
        notifications: notifications.data,
      };
    },
  });

  const cartes = [
    { label: 'Utilisateurs', valeur: data?.utilisateurs.total ?? data?.utilisateurs.length ?? 0 },
    { label: 'Employés', valeur: data?.employes.length ?? 0 },
    { label: 'Modules actifs', valeur: data?.modules.length ?? 0 },
    { label: 'Notifications récentes', valeur: data?.notifications.length ?? 0 },
  ];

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
          Le tableau de bord agrège les premiers modules du socle: gestion des comptes, structure RH,
          autorisations, audit, notifications et intégration IA. Les pages suivantes pilotent directement
          les endpoints NestJS exposés dans l’API.
        </p>
      </Card>
    </div>
  );
}
