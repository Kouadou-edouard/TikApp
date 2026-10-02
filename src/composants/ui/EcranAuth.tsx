import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import clsx from 'clsx';
import Logo from './Logo';

// Billets décoratifs qui flottent sur le fond sombre
const BilletDecor = ({ className, delai = 0, ton = 'flame' }: { className?: string; delai?: number; ton?: 'flame' | 'gold' | 'ink' }) => (
  <div
    className={clsx(
      'absolute ticket-notch rounded-2xl shadow-2xl',
      ton === 'flame' && 'bg-gradient-to-br from-flame-400 to-flame-700',
      ton === 'gold' && 'bg-gradient-to-br from-gold-300 to-gold-500',
      ton === 'ink' && 'bg-gradient-to-br from-ink-600 to-ink-800 ring-1 ring-white/10',
      className
    )}
    style={{ animationDelay: `${delai}s` }}
  >
    <div className="absolute inset-x-3 top-[62%] perforation text-white/30" />
    <div className="absolute top-3 left-3 h-1.5 w-8 rounded-full bg-white/40" />
    <div className="absolute top-6 left-3 h-1.5 w-5 rounded-full bg-white/25" />
  </div>
);

export const FondNuit = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <div className={clsx('relative overflow-hidden bg-ink-950', className)}>
    <div className="absolute -top-24 -left-20 size-80 animate-glow rounded-full bg-flame-600/40 blur-3xl" />
    <div className="absolute -right-24 bottom-0 size-72 animate-glow rounded-full bg-gold-500/20 blur-3xl [animation-delay:1.5s]" />
    <div className="absolute inset-0 grain opacity-50" />
    <BilletDecor className="-right-5 bottom-[16%] h-16 w-28 rotate-12 animate-float lg:top-[10%] lg:right-[6%] lg:bottom-auto lg:h-20 lg:w-32" delai={0} />
    <BilletDecor className="right-[30%] bottom-[6%] hidden h-16 w-28 -rotate-12 animate-float-slow lg:block" delai={1.2} ton="gold" />
    <BilletDecor className="right-[4%] bottom-[22%] hidden h-14 w-24 rotate-[24deg] animate-float opacity-80 lg:block" delai={2.4} ton="ink" />
    <div className="relative">{children}</div>
  </div>
);

interface EcranAuthProps {
  titre: string;
  sousTitre: string;
  children: ReactNode;
  retour?: boolean;
}

// Gabarit des écrans de connexion et d'inscription
const EcranAuth = ({ titre, sousTitre, children, retour }: EcranAuthProps) => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-dvh flex-col bg-ink-950 lg:flex-row">
      {/* Bandeau de marque */}
      <FondNuit className="flex shrink-0 flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-16 lg:w-1/2 lg:justify-between lg:p-14">
        <div className="flex items-center justify-between">
          <Logo theme="clair" taille={38} />
          {retour && (
            <button
              onClick={() => navigate(-1)}
              className="flex size-11 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20"
              aria-label="Retour"
            >
              <ChevronLeft size={22} />
            </button>
          )}
        </div>
        <div className="mt-10 max-w-md animate-fade-up lg:mt-0">
          <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-flame-300 uppercase">Billetterie tout-en-un</p>
          <h2 className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-white lg:text-6xl">
            Vivez l'événement.<br />
            <span className="bg-gradient-to-r from-flame-400 to-gold-400 bg-clip-text text-transparent">Le billet suit.</span>
          </h2>
          <p className="mt-4 hidden text-lg text-ink-300 lg:block">
            Achetez vos billets, organisez vos événements et contrôlez les entrées, depuis un seul compte.
          </p>
        </div>
      </FondNuit>

      {/* Formulaire */}
      <div className="relative z-10 -mt-8 flex flex-1 animate-slide-up flex-col rounded-t-[2rem] bg-paper px-6 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] lg:mt-0 lg:items-center lg:justify-center lg:rounded-none">
        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink-950">{titre}</h1>
          <p className="mt-1.5 text-ink-500">{sousTitre}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default EcranAuth;
