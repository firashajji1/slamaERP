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
