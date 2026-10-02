import { createContext, useContext } from 'react';
import { User } from 'firebase/auth';

// Un même compte peut permuter entre les deux rôles
export type Mode = 'client' | 'merchant';

export const ACCUEIL_PAR_MODE: Record<Mode, string> = {
  client: '/discovery-event',
  merchant: '/dashboard-marchand',
};

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  pinVerifie: boolean;
  mode: Mode | null;
  validerPin: () => void;
  changerMode: (mode: Mode) => Promise<void>;
  deconnexion: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return context;
};
