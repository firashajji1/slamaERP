export interface UtilisateurAuthentifie {
  sub: string;
  email: string;
  nomUtilisateur: string;
  prenom: string;
  nom: string;
  entrepriseId: string;
  permissions: string[];
  rolesGlobaux: string[];
  rolesModules: Array<{ module: string; role?: string }>;
}

export interface PaginationResultat<T> {
  donnees: T[];
  total: number;
  page: number;
  limite: number;
}

export interface CreationCompteRhResultat {
  employe: {
    id: string;
    matricule: string;
    prenom: string;
    nom: string;
    poste: string;
    emailProfessionnel?: string | null;
    telephone?: string | null;
    departement: string;
  };
  utilisateur: {
    id: string;
    codeUtilisateur: string;
    email: string;
    nomUtilisateur: string;
    actif: boolean;
  };
  affectationModule: {
    id: string;
    module: string;
    codeModule: string;
    role: string | null;
    codeRole: string | null;
  };
  affectationRoleGlobal: {
    id: string;
    role: string;
    codeRole: string;
  } | null;
  notification: {
    id: string;
    titre: string;
    creeLe: string;
  } | null;
  audit: {
    id: string;
    action: string;
    creeLe: string;
  };
  acces: {
    identifiant: string;
    email: string;
    motDePasseTemporaire: string;
  };
}
