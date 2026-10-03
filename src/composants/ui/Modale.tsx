import { ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModaleProps {
  ouverte: boolean;
  onFermer: () => void;
  titre: string;
  children: ReactNode;
  pied?: ReactNode;
}

// Feuille qui monte du bas sur mobile, fenêtre centrée sur grand écran.
// Rendue dans <body> (portail) pour passer au-dessus de la barre de navigation,
// quel que soit l'empilement des éléments animés de la page.
const Modale = ({ ouverte, onFermer, titre, children, pied }: ModaleProps) => {
  useEffect(() => {
    if (!ouverte) return;
    const surTouche = (e: KeyboardEvent) => e.key === 'Escape' && onFermer();
    document.addEventListener('keydown', surTouche);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', surTouche);
      document.body.style.overflow = '';
    };
  }, [ouverte, onFermer]);

  if (!ouverte) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={titre}>
      <div className="absolute inset-0 animate-fade-in bg-ink-950/60 backdrop-blur-sm" onClick={onFermer} />
      <div className="relative flex max-h-[92dvh] w-full animate-slide-up flex-col rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:animate-scale-in sm:rounded-3xl">
        <div className="mx-auto mt-3 h-1.5 w-10 rounded-full bg-ink-200 sm:hidden" />
        <div className="flex items-center justify-between px-6 pt-4 pb-2 sm:pt-6">
          <h2 className="font-display text-xl font-bold text-ink-950">{titre}</h2>
          <button onClick={onFermer} className="rounded-full p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900" aria-label="Fermer">
            <X size={20} />
          </button>
        </div>
        <div className={pied ? 'overflow-y-auto px-6 pb-4' : 'overflow-y-auto px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]'}>{children}</div>
        {pied && <div className="flex gap-3 border-t border-ink-100 px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{pied}</div>}
      </div>
    </div>,
    document.body
  );
};

export default Modale;
