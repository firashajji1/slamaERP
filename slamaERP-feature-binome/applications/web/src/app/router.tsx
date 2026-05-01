import { useQuery } from '@tanstack/react-query';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { LayoutERP } from '../components/layout/layout';
import { CreationCompteRhPage } from '../features/admin-it/creation-compte-rh-page';
import { AffectationsPage } from '../features/autorisations/affectations-page';
import { PermissionsPage } from '../features/autorisations/permissions-page';
import { RolesGlobauxPage } from '../features/autorisations/roles-globaux-page';
import { RolesModulesPage } from '../features/autorisations/roles-modules-page';
import { ConnexionPage } from '../features/authentification/connexion-page';
import { useAuth } from '../features/authentification/auth-context';
import { DashboardPage } from '../features/dashboard/dashboard-page';
import { EmployesPage } from '../features/employes/page';
import { IAPage } from '../features/ia/page';
import { JournalAuditPage } from '../features/journal-audit/page';
import { ModulesMetiersPage } from '../features/modules-metiers/page';
import { NotificationsPage } from '../features/notifications/page';
import { EspaceRhPage } from '../features/rh/espace-rh-page';
import { UtilisateursPage } from '../features/utilisateurs/page';
import { api } from '../lib/api';

function RouteProtegee({ children }: { children: React.ReactNode }) {
  const { utilisateur, chargement } = useAuth();
  const location = useLocation();

  if (chargement) {
    return <div className="p-8 text-sm text-slate-600">Chargement...</div>;
  }

  if (!utilisateur) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

function RouteAutorisee({ children, autorise }: { children: React.ReactNode; autorise: boolean }) {
  if (!autorise) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

export function AppRouter() {
  const { utilisateur } = useAuth();
  const permissions = utilisateur?.permissions ?? [];
  const aAccesAdminIt = [
    'utilisateurs.creation',
    'employes.creation',
    'autorisations.modification',
  ].every((permission) => permissions.includes(permission));
  const aAccesRh = (utilisateur?.rolesModules ?? []).some((item) => item.module === 'RH' && item.role);

  useQuery({
    queryKey: ['resume-dashboard'],
    queryFn: async () => {
      const [utilisateurs, employes, modules] = await Promise.all([
        permissions.includes('utilisateurs.lecture')
          ? api.get('/utilisateurs?page=1&limite=5').then((response) => response.data)
          : Promise.resolve(null),
        permissions.includes('employes.lecture')
          ? api.get('/employes?page=1&limite=5').then((response) => response.data)
          : Promise.resolve(null),
        permissions.includes('modules_metiers.lecture')
          ? api.get('/modules-metiers?page=1&limite=5').then((response) => response.data)
          : Promise.resolve(null),
      ]);
      return { utilisateurs, employes, modules };
    },
    enabled:
      Boolean(utilisateur) &&
      ['utilisateurs.lecture', 'employes.lecture', 'modules_metiers.lecture'].some((permission) =>
        permissions.includes(permission),
      ),
  });

  return (
    <Routes>
      <Route path="/connexion" element={<ConnexionPage />} />
      <Route
        path="/"
        element={
          <RouteProtegee>
            <LayoutERP />
          </RouteProtegee>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="utilisateurs" element={<UtilisateursPage />} />
        <Route path="employes" element={<EmployesPage />} />
        <Route
          path="admin-it/creation-compte-rh"
          element={
            <RouteAutorisee autorise={aAccesAdminIt}>
              <CreationCompteRhPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="rh"
          element={
            <RouteAutorisee autorise={aAccesRh}>
              <EspaceRhPage />
            </RouteAutorisee>
          }
        />
        <Route path="modules-metiers" element={<ModulesMetiersPage />} />
        <Route path="roles-globaux" element={<RolesGlobauxPage />} />
        <Route path="roles-modules" element={<RolesModulesPage />} />
        <Route path="permissions" element={<PermissionsPage />} />
        <Route path="affectations" element={<AffectationsPage />} />
        <Route path="journal-audit" element={<JournalAuditPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="ia" element={<IAPage />} />
      </Route>
    </Routes>
  );
}
