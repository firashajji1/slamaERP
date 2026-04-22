import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { api } from '../../lib/api';
import type { UtilisateurAuthentifie } from '../../types';

interface AuthContextValue {
  utilisateur: UtilisateurAuthentifie | null;
  chargement: boolean;
  connexion: (identifiant: string, motDePasse: string) => Promise<void>;
  deconnexion: () => Promise<void>;
  rafraichirProfil: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [utilisateur, setUtilisateur] = useState<UtilisateurAuthentifie | null>(null);
  const [chargement, setChargement] = useState(true);

  const chargerProfil = async () => {
    try {
      const { data } = await api.get<UtilisateurAuthentifie>('/authentification/profil');
      setUtilisateur(data);
    } catch {
      setUtilisateur(null);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    void chargerProfil();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      utilisateur,
      chargement,
      connexion: async (identifiant, motDePasse) => {
        await api.post('/authentification/connexion', { identifiant, motDePasse });
        await chargerProfil();
      },
      deconnexion: async () => {
        await api.post('/authentification/deconnexion');
        setUtilisateur(null);
      },
      rafraichirProfil: chargerProfil,
    }),
    [utilisateur, chargement],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider');
  }
  return context;
}
