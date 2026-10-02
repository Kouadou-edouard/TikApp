import { useState } from 'react';
import { ShoppingBag, Store, ArrowRight, Check, Ticket, ScanLine, BarChart3, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { ACCUEIL_PAR_MODE, Mode, useAuth } from '../../contexte/auth';
import { FondNuit } from '../ui/EcranAuth';
import Logo from '../ui/Logo';
import Bouton from '../ui/Bouton';
import { useNotification } from '../ui/notifications';

const MODES = [
  {
    id: 'client' as Mode,
    titre: 'Je sors',
    role: 'Mode client',
    description: 'Trouvez un événement et achetez vos billets en quelques secondes.',
    icone: ShoppingBag,
    atouts: [
      { icone: Compass, texte: 'Découvrir les événements' },
      { icone: Ticket, texte: 'Billets avec QR code' },
    ],
  },
  {
    id: 'merchant' as Mode,
    titre: "J'organise",
    role: 'Mode marchand',
    description: 'Publiez vos événements, suivez vos ventes et contrôlez les entrées.',
    icone: Store,
    atouts: [
      { icone: BarChart3, texte: 'Tableau de bord des ventes' },
      { icone: ScanLine, texte: 'Scanner de billets' },
    ],
  },
];

const WelcomeScreen = () => {
  const { mode, changerMode } = useAuth();
  const notifier = useNotification();
  // Le dernier mode utilisé est présélectionné
  const [selectedMode, setSelectedMode] = useState<Mode | null>(mode);
  const [enCours, setEnCours] = useState(false);
  const navigate = useNavigate();

  const handleContinue = async () => {
    if (!selectedMode) return;
    setEnCours(true);
    try {
      await changerMode(selectedMode);
      navigate(ACCUEIL_PAR_MODE[selectedMode]);
    } catch (error) {
      console.error("Erreur lors du changement de mode :", error);
      notifier.erreur("Impossible de changer de mode, réessayez.");
      setEnCours(false);
    }
  };

  return (
    <FondNuit className="min-h-dvh">
      <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <Logo theme="clair" taille={34} />

        <div className="mt-12 animate-fade-up">
          <p className="text-sm font-semibold tracking-[0.2em] text-flame-300 uppercase">Un compte, deux rôles</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Que faites-vous<br />aujourd'hui ?
          </h1>
          <p className="mt-3 text-ink-300">Vous pourrez changer de mode à tout moment depuis votre profil.</p>
        </div>

        <div className="mt-8 grid flex-1 content-start gap-4 sm:grid-cols-2">
          {MODES.map(({ id, titre, role, description, icone: Icone, atouts }, i) => {
            const actif = selectedMode === id;
            return (
              <button
                key={id}
                onClick={() => setSelectedMode(id)}
                style={{ animationDelay: `${150 + i * 100}ms` }}
                className={clsx(
                  'group relative animate-fade-up overflow-hidden rounded-3xl p-5 text-left transition-all duration-500 ease-spring',
                  actif
                    ? 'scale-[1.02] bg-white text-ink-950 shadow-2xl shadow-flame-500/20'
                    : 'bg-white/[0.06] text-white ring-1 ring-white/10 backdrop-blur hover:bg-white/10'
                )}
                aria-pressed={actif}
              >
                <div className="flex items-start justify-between">
                  <div className={clsx(
                    'flex size-12 items-center justify-center rounded-2xl transition-colors duration-500',
                    actif ? 'bg-flame-500 text-white' : 'bg-white/10 text-flame-300'
                  )}>
                    <Icone size={24} />
                  </div>
                  <div className={clsx(
                    'flex size-7 items-center justify-center rounded-full transition-all duration-500 ease-spring',
                    actif ? 'scale-100 bg-flame-500 text-white' : 'scale-75 ring-2 ring-white/20'
                  )}>
                    {actif && <Check size={16} strokeWidth={3} className="animate-pop" />}
                  </div>
                </div>

                <p className={clsx('mt-5 text-xs font-semibold tracking-wider uppercase', actif ? 'text-flame-600' : 'text-ink-400')}>{role}</p>
                <h2 className="mt-1 font-display text-2xl font-bold">{titre}</h2>
                <p className={clsx('mt-1.5 text-sm', actif ? 'text-ink-500' : 'text-ink-300')}>{description}</p>

                {/* Ligne de découpe façon billet */}
                <div className={clsx('my-4 perforation', actif ? 'text-ink-200' : 'text-white/15')} />

                <ul className="space-y-2">
                  {atouts.map(({ icone: IconeAtout, texte }) => (
                    <li key={texte} className={clsx('flex items-center gap-2 text-sm font-medium', actif ? 'text-ink-700' : 'text-ink-200')}>
                      <IconeAtout size={16} className={actif ? 'text-flame-500' : 'text-flame-300'} />
                      {texte}
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        <Bouton
          taille="lg"
          pleineLargeur
          onClick={handleContinue}
          disabled={!selectedMode}
          chargement={enCours}
          iconeFin={<ArrowRight size={20} />}
          className="mt-8 animate-fade-up [animation-delay:400ms]"
        >
          {selectedMode ? `Continuer en ${selectedMode === 'client' ? 'client' : 'marchand'}` : 'Choisissez un mode'}
        </Bouton>
      </div>
    </FondNuit>
  );
};

export default WelcomeScreen;
