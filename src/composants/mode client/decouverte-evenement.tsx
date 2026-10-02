import React, { useState, useEffect, useMemo } from 'react';
import { Search, MapPin, ArrowUpRight, SearchX, Flame, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { db } from '../../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useAuth } from '../../contexte/auth';
import { getPlacesDisponibles } from '../../utils/billets';
import { formaterPrix, formaterHeure, jourEtMois } from '../../utils/format';
import Page from '../ui/Page';
import Logo from '../ui/Logo';
import { EtatVide, ImageEvenement, Pastille, Squelette } from '../ui/Elements';

// Définition du type EventType
interface EventType {
  id: string;
  title: string;
  description: string;
  date: Date | null;
  location: string;
  price: number;
  imageUrl: string;
  category: string;
  places: number;
  userId: string;
}

const TOUTES = 'Tous';

const PastilleDate = ({ date, className }: { date: Date; className?: string }) => {
  const { jour, mois } = jourEtMois(date);
  return (
    <div className={clsx('flex w-14 flex-col items-center rounded-2xl bg-white/95 py-1.5 shadow-lg backdrop-blur', className)}>
      <span className="font-display text-xl leading-none font-extrabold text-ink-950">{jour}</span>
      <span className="text-[10px] font-bold tracking-wider text-flame-600">{mois}</span>
    </div>
  );
};

const Disponibilite = ({ places }: { places: number }) => {
  if (places <= 0) return <Pastille ton="sombre">Complet</Pastille>;
  if (places <= 10) return <Pastille ton="flame" className="bg-flame-500 text-white ring-flame-400"><Flame size={12} />Plus que {places}</Pastille>;
  return null;
};

const HomeDiscoveryScreen = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categorie, setCategorie] = useState(TOUTES);
  const [events, setEvents] = useState<EventType[]>([]);
  const [chargement, setChargement] = useState(true);

  // 🔄 Récupération des événements depuis Firestore avec try/catch pour éviter les plantages
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'events'));
        const debutAujourdhui = new Date();
        debutAujourdhui.setHours(0, 0, 0, 0);

        const eventsData = querySnapshot.docs
          .map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              title: data.title ?? 'Événement',
              description: data.description ?? '',
              date: data.date?.seconds ? new Date(data.date.seconds * 1000) : null,
              location: data.location ?? '',
              price: Number(data.price) || 0,
              imageUrl: data.imageUrl || '',
              category: data.category || 'Autre',
              places: getPlacesDisponibles(data),
              userId: data.userId,
            } as EventType;
          })
          // Seuls les événements à venir sont proposés, du plus proche au plus lointain
          .filter(event => !event.date || event.date >= debutAujourdhui)
          .sort((a, b) => (a.date?.getTime() ?? Infinity) - (b.date?.getTime() ?? Infinity));

        setEvents(eventsData);
      } catch (error) {
        console.error("Erreur lors du chargement des événements :", error); // 🔥 Log propre de l'erreur
      } finally {
        setChargement(false);
      }
    };

    fetchEvents();
  }, []);

  const categories = useMemo(
    () => [TOUTES, ...Array.from(new Set(events.map(e => e.category)))],
    [events]
  );

  // 🔎 Recherche en temps réel sur le titre et le lieu, puis filtre par catégorie
  const filteredEvents = useMemo(() => {
    const recherche = searchQuery.trim().toLowerCase();
    return events.filter(event =>
      (categorie === TOUTES || event.category === categorie) &&
      (event.title.toLowerCase().includes(recherche) || event.location.toLowerCase().includes(recherche))
    );
  }, [events, searchQuery, categorie]);

  const filtreActif = searchQuery !== '' || categorie !== TOUTES;
  const aLaUne = !filtreActif ? filteredEvents.find(e => e.places > 0) : undefined;
  const autres = filteredEvents.filter(e => e.id !== aLaUne?.id);

  const ouvrir = (id: string) => navigate(`/event/${id}`);

  return (
    <Page largeur="xl">
      {/* En-tête */}
      <header className="sticky top-0 z-30 -mx-4 bg-paper/85 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between">
          <Logo taille={32} />
          <Pastille ton="flame">Mode client</Pastille>
        </div>

        <div className="group relative mt-4">
          <Search size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-400 transition-colors group-focus-within:text-flame-500" />
          <input
            type="search"
            placeholder="Un concert, un lieu, un festival..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="h-13 w-full rounded-2xl bg-white pr-12 pl-12 text-[15px] shadow-sm ring-1 ring-ink-100 transition outline-none placeholder:text-ink-400 focus:shadow-lg focus:ring-2 focus:ring-flame-500 [&::-webkit-search-cancel-button]:hidden"
            aria-label="Rechercher un événement"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700" aria-label="Effacer la recherche">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Catégories */}
        {categories.length > 2 && (
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategorie(cat)}
                className={clsx(
                  'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300',
                  categorie === cat ? 'bg-ink-950 text-white shadow-md' : 'bg-white text-ink-600 ring-1 ring-ink-100 hover:ring-ink-300'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </header>

      {chargement ? (
        <div className="mt-4 space-y-6">
          <Squelette className="h-72 rounded-3xl" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map(i => <Squelette key={i} className="h-72 rounded-3xl" />)}
          </div>
        </div>
      ) : filteredEvents.length === 0 ? (
        <EtatVide
          icone={SearchX}
          titre={filtreActif ? 'Aucun résultat' : 'Pas encore d’événement'}
          texte={filtreActif ? 'Essayez un autre mot-clé ou une autre catégorie.' : 'Revenez bientôt : de nouveaux événements arrivent.'}
        />
      ) : (
        <div className="mt-4">
          {/* À la une */}
          {aLaUne && (
            <section className="animate-fade-up">
              <h2 className="mb-3 font-display text-lg font-bold text-ink-950">À la une</h2>
              <button
                onClick={() => ouvrir(aLaUne.id)}
                className="group relative block h-80 w-full overflow-hidden rounded-[2rem] text-left shadow-ticket sm:h-96"
              >
                <ImageEvenement src={aLaUne.imageUrl} titre={aLaUne.title} className="absolute inset-0 size-full transition-transform duration-700 ease-spring group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
                <div className="absolute top-4 left-4 flex items-start gap-2">
                  {aLaUne.date && <PastilleDate date={aLaUne.date} />}
                </div>
                <div className="absolute top-4 right-4 flex gap-2">
                  <Pastille ton="sombre">{aLaUne.category}</Pastille>
                  <Disponibilite places={aLaUne.places} />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="font-display text-3xl leading-tight font-extrabold text-white sm:text-4xl">{aLaUne.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-200">
                    <span className="flex items-center gap-1.5"><MapPin size={15} />{aLaUne.location}</span>
                    {aLaUne.date && <span>{formaterHeure(aLaUne.date)}</span>}
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="font-display text-xl font-bold text-gold-300">{formaterPrix(aLaUne.price)}</span>
                    <span className="flex items-center gap-1.5 rounded-full bg-flame-500 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-transform duration-300 ease-spring group-hover:scale-105">
                      Réserver <ArrowUpRight size={16} />
                    </span>
                  </div>
                </div>
              </button>
            </section>
          )}

          {/* Liste */}
          {autres.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 font-display text-lg font-bold text-ink-950">
                {filtreActif ? `${filteredEvents.length} résultat${filteredEvents.length > 1 ? 's' : ''}` : 'Prochainement'}
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {autres.map((event, i) => (
                  <button
                    key={event.id}
                    onClick={() => ouvrir(event.id)}
                    style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                    className="group animate-fade-up overflow-hidden rounded-3xl bg-white text-left shadow-ticket ring-1 ring-ink-100 transition-all duration-500 ease-spring hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative h-44 overflow-hidden">
                      <ImageEvenement src={event.imageUrl} titre={event.title} className="size-full transition-transform duration-700 ease-spring group-hover:scale-110" />
                      {event.date && <PastilleDate date={event.date} className="absolute top-3 left-3" />}
                      <div className="absolute top-3 right-3"><Disponibilite places={event.places} /></div>
                    </div>
                    {/* Talon du billet */}
                    <div className="relative px-5 pt-4 pb-5">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold tracking-wider text-flame-600 uppercase">{event.category}</span>
                        {event.userId === user?.uid && <Pastille ton="or">Votre événement</Pastille>}
                      </div>
                      <h3 className="line-clamp-1 font-display text-lg font-bold text-ink-950">{event.title}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-500">
                        <MapPin size={14} className="shrink-0" /><span className="truncate">{event.location}</span>
                      </p>
                      <div className="my-4 perforation text-ink-100" />
                      <div className="flex items-center justify-between">
                        <span className="font-display text-lg font-bold text-ink-950">{formaterPrix(event.price)}</span>
                        <span className="flex size-10 items-center justify-center rounded-full bg-ink-950 text-white transition-all duration-300 ease-spring group-hover:rotate-45 group-hover:bg-flame-500">
                          <ArrowUpRight size={18} />
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </Page>
  );
};

export default HomeDiscoveryScreen;
