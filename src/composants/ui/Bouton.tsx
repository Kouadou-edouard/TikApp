import { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

type Variante = 'primaire' | 'secondaire' | 'fantome' | 'danger' | 'clair' | 'sombre';
type Taille = 'sm' | 'md' | 'lg';

interface BoutonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  taille?: Taille;
  chargement?: boolean;
  icone?: ReactNode;
  iconeFin?: ReactNode;
  pleineLargeur?: boolean;
}

const VARIANTES: Record<Variante, string> = {
  primaire: 'bg-flame-500 text-white shadow-glow hover:bg-flame-600 hover:-translate-y-0.5',
  secondaire: 'bg-white text-ink-900 ring-1 ring-ink-200 hover:bg-ink-50 hover:ring-ink-300',
  fantome: 'text-ink-700 hover:bg-ink-100',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  clair: 'bg-white/10 text-white ring-1 ring-white/15 backdrop-blur hover:bg-white/20',
  sombre: 'bg-ink-950 text-white hover:bg-ink-800 hover:-translate-y-0.5',
};

const TAILLES: Record<Taille, string> = {
  sm: 'h-9 px-3.5 text-sm rounded-xl',
  md: 'h-12 px-5 text-[15px] rounded-2xl',
  lg: 'h-14 px-6 text-base rounded-2xl',
};

export const Spinner = ({ className }: { className?: string }) => (
  <span
    className={clsx('inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent', className)}
    aria-hidden="true"
  />
);

const Bouton = ({
  variante = 'primaire',
  taille = 'md',
  chargement = false,
  icone,
  iconeFin,
  pleineLargeur = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: BoutonProps) => (
  <button
    type={type}
    disabled={disabled || chargement}
    className={clsx(
      'inline-flex select-none items-center justify-center gap-2 font-semibold transition-all duration-300 ease-spring',
      'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
      VARIANTES[variante],
      TAILLES[taille],
      pleineLargeur && 'w-full',
      className
    )}
    {...props}
  >
    {chargement ? <Spinner /> : icone}
    {children}
    {!chargement && iconeFin}
  </button>
);

export default Bouton;
