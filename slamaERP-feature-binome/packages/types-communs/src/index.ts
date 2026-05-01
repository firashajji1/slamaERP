export type StatutActivation = 'ACTIF' | 'INACTIF';

export type ActionPermission =
  | 'lecture'
  | 'creation'
  | 'modification'
  | 'suppression'
  | 'validation'
  | 'export';

export interface PaginationReponse<T> {
  donnees: T[];
  total: number;
  page: number;
  limite: number;
}
