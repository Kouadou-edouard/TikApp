import React, { useEffect, useState } from "react";
import { ChevronLeft, Share2, Calendar, MapPin, Clock, Users, Plus, Minus, ArrowRight, CalendarX } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import clsx from "clsx";
import { db } from "../../firebase";
import { useAuth } from "../../contexte/auth";
import { getPlacesDisponibles } from "../../utils/billets";
import { formaterDateLongue, formaterHeure, formaterMontant, formaterPrix } from "../../utils/format";
import Bouton from "../ui/Bouton";
import { EtatVide, ImageEvenement, Pastille, Squelette } from "../ui/Elements";
import { useNotification } from "../ui/notifications";

interface EventData {
  title: string;
  price: number;
  date: Date | null;
  location: string;
  available: number;
  capacity: number;
  description: string;
  category: string;
  imageUrl?: string;
  userId?: string;
}

const MAX_BILLETS = 5;

const TuileInfo = ({ icone: Icone, label, valeur }: { icone: typeof Calendar; label: string; valeur: string }) => (
  <div className="flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink-100">
    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
      <Icone size={20} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-medium text-ink-400">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-ink-900 first-letter:uppercase">{valeur}</p>
    </div>
  </div>
);

const EventDetailScreen: React.FC = () => {
  const navigate = useNavigate();
  const notifier = useNotification();
  const { eventId } = useParams();
  const { user } = useAuth();

  const [ticketCount, setTicketCount] = useState<number>(1);
  const [event, setEvent] = useState<EventData | null>(null);
  const [introuvable, setIntrouvable] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!eventId) return;

      try {
        const docSnap = await getDoc(doc(db, "events", eventId));

        if (docSnap.exists()) {
          const data = docSnap.data();
          setEvent({
            title: data.title,
            price: Number(data.price) || 0,
            date: data.date?.toDate?.() ?? null,
            location: data.location,
            available: getPlacesDisponibles(data),
            capacity: Number.isFinite(data.tickets) ? data.tickets : 0,
            description: data.description,
            category: data.category || "Événement",
            imageUrl: data.imageUrl,
            userId: data.userId,
          });
        } else {
          setIntrouvable(true);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération de l'événement :", error);
        setIntrouvable(true);
      }
    };

    fetchEvent();
  }, [eventId]);

  const handlePartager = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: event?.title, text: `${event?.title} sur TikApp`, url });
      } else {
        await navigator.clipboard.writeText(url);
        notifier.succes("Lien copié dans le presse-papiers");
      }
    } catch {
      // partage annulé par l'utilisateur
    }
  };

  if (introuvable) {
    return (
      <div className="min-h-dvh bg-paper px-4 pt-10">
        <EtatVide
          icone={CalendarX}
          titre="Événement introuvable"
          texte="Il a peut-être été supprimé par son organisateur."
          action={<Bouton onClick={() => navigate("/discovery-event")}>Voir les événements</Bouton>}
        />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-dvh bg-paper" role="status" aria-label="Chargement de l'événement">
        <Squelette className="h-[46dvh] rounded-none" />
        <div className="mx-auto max-w-2xl space-y-4 px-4 pt-6">
          <Squelette className="h-9 w-2/3" />
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map(i => <Squelette key={i} className="h-20" />)}
          </div>
          <Squelette className="h-28" />
        </div>
      </div>
    );
  }

  const totalPrice = ticketCount * event.price;
  const maxTickets = Math.min(MAX_BILLETS, event.available);
  // Un marchand ne peut pas acheter de billets pour son propre événement
  const isOwnEvent = !!user && event.userId === user.uid;
  const complet = event.available <= 0;
  const remplissage = event.capacity > 0 ? Math.round(((event.capacity - event.available) / event.capacity) * 100) : 0;

  return (
    <div className="min-h-dvh bg-paper pb-40">
      {/* Affiche */}
      <div className="relative h-[46dvh] min-h-80 overflow-hidden">
        <ImageEvenement src={event.imageUrl} titre={event.title} className="absolute inset-0 size-full animate-scale-in" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-ink-950/40" />
        <div className="absolute inset-x-0 top-0 flex justify-between p-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <button onClick={() => navigate(-1)} className="flex size-11 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/25 active:scale-95" aria-label="Retour">
            <ChevronLeft size={22} />
          </button>
          <button onClick={handlePartager} className="flex size-11 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/20 backdrop-blur-md transition hover:bg-white/25 active:scale-95" aria-label="Partager">
            <Share2 size={20} />
          </button>
        </div>
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-2xl animate-fade-up px-5 pb-12 [animation-delay:150ms]">
          <div className="mb-3 flex flex-wrap gap-2">
            <Pastille ton="sombre">{event.category}</Pastille>
            {isOwnEvent && <Pastille ton="or">Votre événement</Pastille>}
          </div>
          <h1 className="font-display text-3xl leading-tight font-extrabold text-white sm:text-5xl">{event.title}</h1>
        </div>
      </div>

      {/* Contenu */}
      <div className="relative z-10 mx-auto -mt-6 max-w-2xl rounded-t-[2rem] bg-paper px-4 pt-6 sm:px-6">
        <div className="grid animate-fade-up grid-cols-2 gap-3 [animation-delay:200ms]">
          {event.date && <TuileInfo icone={Calendar} label="Date" valeur={formaterDateLongue(event.date)} />}
          {event.date && <TuileInfo icone={Clock} label="Heure" valeur={formaterHeure(event.date)} />}
          <div className="col-span-2"><TuileInfo icone={MapPin} label="Lieu" valeur={event.location} /></div>
        </div>

        {/* Remplissage */}
        <div className="mt-3 animate-fade-up rounded-2xl bg-ink-950 p-4 text-white [animation-delay:260ms]">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-semibold"><Users size={18} className="text-flame-300" />
              {complet ? 'Complet' : `${event.available} place${event.available > 1 ? 's' : ''} restante${event.available > 1 ? 's' : ''}`}
            </span>
            {event.capacity > 0 && <span className="text-ink-300">{remplissage}% réservé</span>}
          </div>
          {event.capacity > 0 && (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-flame-500 to-gold-400 transition-[width] duration-1000 ease-spring" style={{ width: `${remplissage}%` }} />
            </div>
          )}
        </div>

        <section className="mt-8 animate-fade-up [animation-delay:320ms]">
          <h2 className="font-display text-xl font-bold text-ink-950">À propos</h2>
          <p className="mt-2 leading-relaxed whitespace-pre-line text-ink-600">{event.description}</p>
        </section>
      </div>

      {/* Barre d'achat */}
      <div className="fixed inset-x-0 bottom-0 z-40 animate-slide-up border-t border-ink-100 bg-white/90 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-xl [animation-delay:400ms]">
        <div className="mx-auto flex max-w-2xl items-center gap-4">
          {!isOwnEvent && !complet && (
            <div className="flex items-center gap-1 rounded-2xl bg-ink-50 p-1 ring-1 ring-ink-100">
              <button
                onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                disabled={ticketCount <= 1}
                className="flex size-10 items-center justify-center rounded-xl text-ink-700 transition hover:bg-white active:scale-90 disabled:opacity-30"
                aria-label="Retirer un billet"
              >
                <Minus size={18} />
              </button>
              <span key={ticketCount} className="w-7 animate-pop text-center font-display text-lg font-bold">{ticketCount}</span>
              <button
                onClick={() => setTicketCount(Math.min(maxTickets, ticketCount + 1))}
                disabled={ticketCount >= maxTickets}
                className="flex size-10 items-center justify-center rounded-xl text-ink-700 transition hover:bg-white active:scale-90 disabled:opacity-30"
                aria-label="Ajouter un billet"
              >
                <Plus size={18} />
              </button>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-ink-400">{isOwnEvent || complet ? 'Prix du billet' : 'Total'}</p>
            <p key={totalPrice} className="animate-fade-in truncate font-display text-xl font-bold text-ink-950">
              {isOwnEvent || complet ? formaterPrix(event.price) : formaterMontant(totalPrice)}
            </p>
          </div>
          <Bouton
            taille="lg"
            disabled={isOwnEvent || event.available < ticketCount}
            iconeFin={!isOwnEvent && !complet && <ArrowRight size={20} />}
            className={clsx(isOwnEvent || complet ? 'bg-ink-300 shadow-none' : '')}
            onClick={() =>
              navigate(`/payment/${eventId}`, {
                state: {
                  eventId,
                  ticketCount,
                  totalPrice,
                  eventTitle: event.title,
                  eventDate: event.date?.toISOString(),
                  eventLocation: event.location,
                },
              })
            }
          >
            {isOwnEvent ? "Votre événement" : complet ? "Complet" : "Réserver"}
          </Bouton>
        </div>
      </div>
    </div>
  );
};

export default EventDetailScreen;
