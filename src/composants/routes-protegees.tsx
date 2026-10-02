import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ACCUEIL_PAR_MODE, Mode, useAuth } from '../contexte/auth';
import { LogoMarque } from './ui/Logo';

// Écran d'attente aux couleurs de TikApp pendant la restauration de la session
const EcranChargement = () => (
  <div className="flex min-h-dvh items-center justify-center bg-ink-950" role="status" aria-label="Chargement">
    <div className="relative">
      <span className="absolute inset-0 animate-pulse-ring rounded-3xl bg-flame-500/40" />
      <LogoMarque taille={64} className="relative animate-pop" />
    </div>
  </div>
);

interface RouteProtegeeProps {
  children: ReactNode;
  // false : seule la connexion est exigée (écran du code PIN)
  pinRequis?: boolean;
  // Mode dans lequel l'utilisateur doit se trouver pour accéder à la page
  mode?: Mode;
}

export const RouteProtegee = ({ children, pinRequis = true, mode }: RouteProtegeeProps) => {
  const { user, loading, pinVerifie, mode: modeActuel } = useAuth();

  if (loading) return <EcranChargement />;
  if (!user) return <Navigate to="/" replace />;
  if (pinRequis && !pinVerifie) return <Navigate to="/secret-code" replace />;
  if (mode) {
    if (!modeActuel) return <Navigate to="/welcome" replace />;
    if (modeActuel !== mode) return <Navigate to={ACCUEIL_PAR_MODE[modeActuel]} replace />;
  }
  return <>{children}</>;
};

// Page de connexion : un utilisateur déjà connecté est renvoyé vers la suite de son parcours
export const RoutePublique = ({ children }: { children: ReactNode }) => {
  const { user, loading, pinVerifie, mode } = useAuth();

  if (loading) return <EcranChargement />;
  if (user) {
    if (!pinVerifie) return <Navigate to="/secret-code" replace />;
    return <Navigate to={mode ? ACCUEIL_PAR_MODE[mode] : '/welcome'} replace />;
  }
  return <>{children}</>;
};
