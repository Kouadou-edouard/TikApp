import { ReactNode, useMemo, useState } from 'react';
import { LucideIcon, Ticket } from 'lucide-react';
import clsx from 'clsx';

export const Squelette = ({ className }: { className?: string }) => (
  <div className={clsx('skeleton rounded-2xl', className)} />
);

interface EtatVideProps {
  icone: LucideIcon;
  titre: string;
  texte?: string;
  action?: ReactNode;
}

export const EtatVide = ({ icone: Icone, titre, texte, action }: EtatVideProps) => (
  <div className="flex animate-fade-up flex-col items-center px-6 py-14 text-center">
    <div className="relative mb-5">
      <div className="absolute inset-0 rotate-6 rounded-3xl bg-flame-100" />
      <div className="relative flex size-20 items-center justify-center rounded-3xl bg-white text-flame-500 shadow-ticket ring-1 ring-ink-100">
        <Icone size={34} strokeWidth={1.75} />
      </div>
    </div>
    <h3 className="font-display text-xl font-bold text-ink-950">{titre}</h3>
    {texte && <p className="mt-1.5 max-w-xs text-sm text-ink-500">{texte}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

// Dégradés de marque utilisés quand un événement n'a pas d'image
const DEGRADES = [
  'from-flame-500 via-flame-600 to-ink-900',
  'from-ink-800 via-ink-900 to-flame-700',
  'from-gold-400 via-flame-500 to-flame-800',
  'from-ink-700 via-flame-600 to-gold-400',
];

const IMAGES_INVALIDES = ['', '/api/placeholder/400/320'];

interface ImageEvenementProps {
  src?: string;
  titre: string;
  className?: string;
}

// Affiche de l'événement, avec une affiche générée aux couleurs de TikApp si l'image manque
export const ImageEvenement = ({ src, titre, className }: ImageEvenementProps) => {
  const [enErreur, setEnErreur] = useState(false);
  const degrade = DEGRADES[(titre.charCodeAt(0) || 0) % DEGRADES.length];

  if (!src || IMAGES_INVALIDES.includes(src) || enErreur) {
    return (
      <div className={clsx('relative overflow-hidden bg-gradient-to-br', degrade, className)}>
        <div className="absolute inset-0 grain opacity-60" />
        <Ticket className="absolute -right-6 -bottom-6 size-36 rotate-[-18deg] text-white/10" strokeWidth={1.25} />
        <span className="absolute top-4 left-4 font-display text-6xl font-extrabold text-white/20">
          {titre.charAt(0).toUpperCase()}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={titre}
      loading="lazy"
      onError={() => setEnErreur(true)}
      className={clsx('object-cover', className)}
    />
  );
};

const COULEURS_CONFETTIS = ['#FF5A2C', '#F7C24F', '#FF9E7A', '#FFFFFF', '#EC3F12'];

// Pluie de confettis pour célébrer un achat
export const Confettis = ({ nombre = 60 }: { nombre?: number }) => {
  const pieces = useMemo(() => Array.from({ length: nombre }, (_, i) => ({
    id: i,
    gauche: Math.random() * 100,
    delai: Math.random() * 0.8,
    duree: 2.2 + Math.random() * 1.6,
    couleur: COULEURS_CONFETTIS[i % COULEURS_CONFETTIS.length],
    largeur: 6 + Math.random() * 6,
    derive: `${(Math.random() - 0.5) * 240}px`,
    rotation: `${360 + Math.random() * 720}deg`,
    rond: Math.random() > 0.6,
  })), [nombre]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {pieces.map(p => (
        <span
          key={p.id}
          className="absolute top-0 animate-confetti"
          style={{
            left: `${p.gauche}%`,
            width: p.largeur,
            height: p.rond ? p.largeur : p.largeur * 0.45,
            borderRadius: p.rond ? '9999px' : '2px',
            background: p.couleur,
            animationDelay: `${p.delai}s`,
            animationDuration: `${p.duree}s`,
            ['--drift' as string]: p.derive,
            ['--spin' as string]: p.rotation,
          }}
        />
      ))}
    </div>
  );
};

interface PastilleProps {
  children: ReactNode;
  ton?: 'flame' | 'vert' | 'gris' | 'rouge' | 'or' | 'sombre';
  className?: string;
}

const TONS = {
  flame: 'bg-flame-50 text-flame-700 ring-flame-200',
  vert: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  gris: 'bg-ink-100 text-ink-600 ring-ink-200',
  rouge: 'bg-rose-50 text-rose-700 ring-rose-200',
  or: 'bg-gold-200/60 text-ink-900 ring-gold-300',
  sombre: 'bg-ink-950/70 text-white ring-white/10 backdrop-blur',
};

export const Pastille = ({ children, ton = 'gris', className }: PastilleProps) => (
  <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1', TONS[ton], className)}>
    {children}
  </span>
);
