import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import clsx from 'clsx';
import NavigationBas from './NavigationBas';

const LARGEURS = {
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-6xl',
};

interface PageProps {
  children: ReactNode;
  navigation?: boolean;
  largeur?: keyof typeof LARGEURS;
  className?: string;
}

// Gabarit commun des écrans de l'application
const Page = ({ children, navigation = true, largeur = 'md', className }: PageProps) => (
  <div className="min-h-dvh bg-paper">
    <main className={clsx('mx-auto w-full animate-fade-in px-4 sm:px-6', LARGEURS[largeur], navigation ? 'pb-32' : 'pb-10', className)}>
      {children}
    </main>
    {navigation && <NavigationBas />}
  </div>
);

interface EnTeteProps {
  titre: string;
  sousTitre?: ReactNode;
  // Chemin de retour, ou true pour revenir à la page précédente
  retour?: string | true;
  actions?: ReactNode;
  surTitre?: ReactNode;
}

export const EnTete = ({ titre, sousTitre, retour, actions, surTitre }: EnTeteProps) => {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 -mx-4 mb-6 bg-paper/85 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-4 backdrop-blur-xl sm:-mx-6 sm:px-6">
      <div className="flex items-center gap-3">
        {retour && (
          <button
            onClick={() => (retour === true ? navigate(-1) : navigate(retour))}
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-ink-800 shadow-sm ring-1 ring-ink-100 transition hover:-translate-x-0.5 hover:ring-ink-200 active:scale-95"
            aria-label="Retour"
          >
            <ChevronLeft size={22} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          {surTitre && <div className="mb-0.5 text-xs font-semibold tracking-wider text-flame-600 uppercase">{surTitre}</div>}
          <h1 className="truncate font-display text-2xl font-bold tracking-tight text-ink-950 sm:text-3xl">{titre}</h1>
          {sousTitre && <p className="mt-0.5 truncate text-sm text-ink-500">{sousTitre}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
};

export default Page;
