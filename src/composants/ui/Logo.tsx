import { useId } from 'react';
import clsx from 'clsx';

interface LogoProps {
  taille?: number;
  avecTexte?: boolean;
  // "clair" : texte blanc, pour les fonds sombres
  theme?: 'sombre' | 'clair';
  className?: string;
}

// Marque TikApp : un billet perforé, frappé d'un T
export const LogoMarque = ({ taille = 40, className }: { taille?: number; className?: string }) => {
  const id = useId();
  return (
    <svg width={taille} height={taille} viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF7A4D" />
          <stop offset="1" stopColor="#EC3F12" />
        </linearGradient>
        <mask id={`${id}-m`}>
          <rect width="48" height="48" fill="#fff" />
          <circle cx="3" cy="29" r="5.5" fill="#000" />
          <circle cx="45" cy="29" r="5.5" fill="#000" />
        </mask>
      </defs>
      <rect x="3" y="5" width="42" height="38" rx="11" fill={`url(#${id}-g)`} mask={`url(#${id}-m)`} />
      <path d="M14.5 16.5h19M24 16.5v17" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M10.5 29h2.5M35 29h2.5" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

const Logo = ({ taille = 40, avecTexte = true, theme = 'sombre', className }: LogoProps) => (
  <div className={clsx('inline-flex items-center gap-2.5', className)}>
    <LogoMarque taille={taille} />
    {avecTexte && (
      <span
        className={clsx(
          'font-display font-extrabold tracking-tight',
          theme === 'clair' ? 'text-white' : 'text-ink-950'
        )}
        style={{ fontSize: taille * 0.62 }}
      >
        Tik<span className="text-flame-500">App</span>
      </span>
    )}
  </div>
);

export default Logo;
