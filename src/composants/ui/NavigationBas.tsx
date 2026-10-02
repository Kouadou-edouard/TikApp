import { NavLink } from 'react-router-dom';
import { CalendarDays, Compass, LayoutDashboard, LucideIcon, ScanLine, Ticket, User } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../../contexte/auth';

interface Onglet {
  vers: string;
  label: string;
  icone: LucideIcon;
  central?: boolean;
}

const ONGLETS_CLIENT: Onglet[] = [
  { vers: '/discovery-event', label: 'Découvrir', icone: Compass },
  { vers: '/tickets', label: 'Billets', icone: Ticket },
  { vers: '/profil', label: 'Profil', icone: User },
];

const ONGLETS_MARCHAND: Onglet[] = [
  { vers: '/dashboard-marchand', label: 'Accueil', icone: LayoutDashboard },
  { vers: '/scanner', label: 'Scanner', icone: ScanLine, central: true },
  { vers: '/events', label: 'Événements', icone: CalendarDays },
  { vers: '/profil', label: 'Profil', icone: User },
];

// Barre d'onglets flottante, adaptée au mode actif
const NavigationBas = () => {
  const { mode } = useAuth();
  const onglets = mode === 'merchant' ? ONGLETS_MARCHAND : ONGLETS_CLIENT;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]" aria-label="Navigation principale">
      <div className="mx-auto flex max-w-md items-center justify-around rounded-[1.75rem] bg-ink-950/90 p-2 shadow-2xl shadow-ink-950/30 ring-1 ring-white/10 backdrop-blur-xl">
        {onglets.map(({ vers, label, icone: Icone, central }) => (
          <NavLink
            key={vers}
            to={vers}
            className={({ isActive }) => clsx(
              'group relative flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition-all duration-300',
              isActive ? 'text-white' : 'text-ink-400 hover:text-ink-200'
            )}
          >
            {({ isActive }) => central ? (
              <>
                <span className={clsx(
                  'flex size-12 -translate-y-4 items-center justify-center rounded-2xl bg-flame-500 text-white shadow-glow ring-4 ring-(--fond-page) transition-transform duration-300 ease-spring',
                  'group-hover:-translate-y-5 group-active:scale-95'
                )}>
                  <Icone size={22} />
                </span>
                <span className="-mt-4">{label}</span>
              </>
            ) : (
              <>
                <Icone size={22} className={clsx('transition-transform duration-300 ease-spring', isActive && '-translate-y-0.5 scale-110')} />
                <span>{label}</span>
                <span className={clsx(
                  'absolute -bottom-0.5 h-1 rounded-full bg-flame-500 transition-all duration-300 ease-spring',
                  isActive ? 'w-5 opacity-100' : 'w-0 opacity-0'
                )} />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default NavigationBas;
