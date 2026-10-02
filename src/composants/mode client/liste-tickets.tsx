import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from "react-router-dom";
import { QrCode, Clock, MapPin, Search, Ticket as TicketIcon, Compass, Sun } from 'lucide-react';
import clsx from 'clsx';
import { db } from '../../firebase';
import { collection, query, where, getDocs, DocumentData } from 'firebase/firestore';
import { useAuth } from '../../contexte/auth';
import { formaterDateLongue, formaterHeure, jourEtMois } from '../../utils/format';
import Page, { EnTete } from '../ui/Page';
import Modale from '../ui/Modale';
import Bouton from '../ui/Bouton';
import { EtatVide, Pastille, Squelette } from '../ui/Elements';
import { LogoMarque } from '../ui/Logo';

// Définition du type pour les statuts
type TicketStatus = 'valid' | 'used' | 'expired';

// Interface pour un ticket
interface Ticket {
  id: string;
  eventName: string;
  date: Date;
  location: string;
  status: TicketStatus;
  qrCode: string;
  code: string;
}

const STATUTS: Record<TicketStatus, { libelle: string; ton: 'vert' | 'gris' | 'rouge'; tampon: string }> = {
  valid: { libelle: 'Valide', ton: 'vert', tampon: '' },
  used: { libelle: 'Utilisé', ton: 'gris', tampon: 'Utilisé' },
  expired: { libelle: 'Expiré', ton: 'rouge', tampon: 'Expiré' },
};

const TicketsList: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [onglet, setOnglet] = useState<'avenir' | 'passes'>('avenir');
  const [loading, setLoading] = useState(true);

  // ➡️ Récupération de l'utilisateur connecté
  const { user } = useAuth();
  const userId = user?.uid;

  useEffect(() => {
    const fetchTickets = async () => {
      if (!userId) return;
      try {
        const querySnapshot = await getDocs(query(collection(db, 'tickets'), where('user_id', '==', userId)));

        // Chaque événement n'est chargé qu'une fois, même s'il a plusieurs billets
        const evenements = new Map<string, DocumentData | null>();
        const debutAujourdhui = new Date();
        debutAujourdhui.setHours(0, 0, 0, 0);

        const fetchedTickets: Ticket[] = [];
        for (const doc of querySnapshot.docs) {
          const ticketData = doc.data();
          const eventId = ticketData.event_id;

          if (!evenements.has(eventId)) {
            const eventSnap = await getDocs(query(collection(db, "events"), where("__name__", "==", eventId)));
            evenements.set(eventId, eventSnap.empty ? null : eventSnap.docs[0].data());
          }
          const eventData = evenements.get(eventId);
          if (!eventData) continue;

          const eventDate: Date = eventData.date.toDate();
          // Un billet non utilisé expire le lendemain de l'événement
          const estExpire = ticketData.status === 'valid' && eventDate < debutAujourdhui;
          fetchedTickets.push({
            id: doc.id,
            eventName: eventData.title,
            date: eventDate,
            location: eventData.location,
            status: estExpire ? 'expired' : ticketData.status as TicketStatus,
            qrCode: ticketData.qrcode,
            code: ticketData.ticket_id,
          });
        }
        setTickets(fetchedTickets);
      } catch (error) {
        console.error("Erreur lors de la récupération des tickets :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [userId]);

  // À venir : du plus proche au plus lointain ; passés : du plus récent au plus ancien
  const { aVenir, passes } = useMemo(() => {
    const recherche = searchTerm.toLowerCase();
    const filtres = tickets.filter(t => t.eventName.toLowerCase().includes(recherche));
    return {
      aVenir: filtres.filter(t => t.status === 'valid').sort((a, b) => a.date.getTime() - b.date.getTime()),
      passes: filtres.filter(t => t.status !== 'valid').sort((a, b) => b.date.getTime() - a.date.getTime()),
    };
  }, [tickets, searchTerm]);

  const affiches = onglet === 'avenir' ? aVenir : passes;

  return (
    <Page>
      <EnTete titre="Mes billets" sousTitre={loading ? 'Chargement...' : `${aVenir.length} billet${aVenir.length > 1 ? 's' : ''} à venir`} />

      {/* Recherche */}
      <div className="group relative">
        <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-400 group-focus-within:text-flame-500" />
        <input
          type="search"
          className="h-12 w-full rounded-2xl bg-white pl-11 text-[15px] ring-1 ring-ink-100 transition outline-none placeholder:text-ink-400 focus:ring-2 focus:ring-flame-500"
          placeholder="Rechercher un billet..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Rechercher un billet"
        />
      </div>

      {/* Onglets */}
      <div className="relative mt-4 grid grid-cols-2 rounded-2xl bg-ink-100 p-1" role="tablist">
        <span className={clsx('absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-sm transition-transform duration-500 ease-spring', onglet === 'passes' && 'translate-x-full')} />
        {([['avenir', 'À venir', aVenir.length], ['passes', 'Passés', passes.length]] as const).map(([id, label, nombre]) => (
          <button
            key={id}
            role="tab"
            aria-selected={onglet === id}
            onClick={() => setOnglet(id)}
            className={clsx('relative z-10 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors', onglet === id ? 'text-ink-950' : 'text-ink-500')}
          >
            {label}
            <span className={clsx('rounded-full px-2 text-xs', onglet === id ? 'bg-flame-500 text-white' : 'bg-ink-200 text-ink-500')}>{nombre}</span>
          </button>
        ))}
      </div>

      {/* Contenu */}
      <div className="mt-5">
        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2].map(i => <Squelette key={i} className="h-32 rounded-3xl" />)}
          </div>
        ) : affiches.length > 0 ? (
          <div key={onglet} className="space-y-4">
            {affiches.map((ticket, i) => {
              const { jour, mois } = jourEtMois(ticket.date);
              const statut = STATUTS[ticket.status];
              const actif = ticket.status === 'valid';
              return (
                <button
                  key={ticket.id}
                  onClick={() => setSelectedTicket(ticket)}
                  style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                  className="group block w-full animate-fade-up text-left drop-shadow-[0_12px_18px_rgb(14_11_20/0.10)] transition-transform duration-500 ease-spring hover:-translate-y-1"
                >
                  <div className="flex ticket-notch-x overflow-hidden rounded-3xl bg-white [--notch-at:6.5rem] [--notch:12px]">
                    {/* Talon daté */}
                    <div className={clsx(
                      'flex w-26 shrink-0 flex-col items-center justify-center py-5 text-white',
                      actif ? 'bg-gradient-to-br from-flame-500 to-flame-700' : 'bg-ink-300'
                    )}>
                      <span className="font-display text-3xl leading-none font-extrabold">{jour}</span>
                      <span className="mt-1 text-xs font-bold tracking-widest">{mois}</span>
                      <span className="mt-2 text-xs opacity-80">{formaterHeure(ticket.date)}</span>
                    </div>
                    {/* Découpe */}
                    <div className="w-0 border-l-2 border-dashed border-ink-100" />
                    <div className="min-w-0 flex-1 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className={clsx('line-clamp-2 font-display text-lg leading-snug font-bold', actif ? 'text-ink-950' : 'text-ink-500')}>{ticket.eventName}</h3>
                        <Pastille ton={statut.ton}>{statut.libelle}</Pastille>
                      </div>
                      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink-500"><MapPin size={14} className="shrink-0" /><span className="truncate">{ticket.location}</span></p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-mono text-xs text-ink-400">#{ticket.code.slice(0, 8).toUpperCase()}</span>
                        <span className={clsx('flex items-center gap-1.5 text-sm font-semibold transition-colors', actif ? 'text-flame-600 group-hover:text-flame-700' : 'text-ink-400')}>
                          <QrCode size={16} /> Ouvrir
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <EtatVide
            icone={onglet === 'avenir' ? TicketIcon : Clock}
            titre={searchTerm ? 'Aucun billet trouvé' : onglet === 'avenir' ? 'Aucun billet à venir' : 'Aucun billet passé'}
            texte={searchTerm ? 'Essayez de modifier votre recherche.' : onglet === 'avenir' ? 'Vos prochains billets apparaîtront ici après votre achat.' : 'Vos billets utilisés ou expirés seront archivés ici.'}
            action={!searchTerm && onglet === 'avenir' && (
              <Bouton icone={<Compass size={18} />} onClick={() => navigate('/discovery-event')}>Découvrir des événements</Bouton>
            )}
          />
        )}
      </div>

      {/* Billet ouvert */}
      <Modale ouverte={!!selectedTicket} onFermer={() => setSelectedTicket(null)} titre="Votre billet">
        {selectedTicket && (
          <div className="pb-2">
            <div className="overflow-hidden rounded-3xl bg-ink-950 text-white">
              <div className="relative p-5">
                <div className="absolute -top-20 -right-20 size-52 rounded-full bg-flame-500/30 blur-3xl" />
                <div className="relative flex items-center gap-2">
                  <LogoMarque taille={22} />
                  <span className="text-xs font-semibold tracking-[0.2em] text-ink-300 uppercase">Billet d'entrée</span>
                </div>
                <h3 className="relative mt-3 font-display text-2xl leading-tight font-bold">{selectedTicket.eventName}</h3>
                <p className="relative mt-2 text-sm text-ink-300 first-letter:uppercase">{formaterDateLongue(selectedTicket.date)} · {formaterHeure(selectedTicket.date)}</p>
                <p className="relative mt-0.5 flex items-center gap-1.5 text-sm text-ink-300"><MapPin size={14} />{selectedTicket.location}</p>
              </div>
              <div className="mx-5 perforation text-white/20" />
              <div className="relative flex flex-col items-center p-6">
                <div className={clsx('relative animate-scale-in rounded-2xl bg-white p-3 [animation-delay:150ms]', selectedTicket.status !== 'valid' && 'opacity-40 grayscale')}>
                  <img src={selectedTicket.qrCode} alt="QR code du billet" className="size-52" />
                </div>
                {selectedTicket.status !== 'valid' && (
                  <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <span className="block animate-stamp rounded-xl border-4 border-rose-500 px-5 py-1.5 font-display text-3xl font-extrabold tracking-widest text-rose-500 uppercase [animation-delay:350ms]">
                      {STATUTS[selectedTicket.status].tampon}
                    </span>
                  </span>
                )}
                <p className="mt-4 font-mono text-sm tracking-wider text-ink-300">{selectedTicket.code.toUpperCase()}</p>
              </div>
            </div>
            {selectedTicket.status === 'valid' && (
              <p className="mt-4 flex items-center justify-center gap-2 text-center text-sm text-ink-500">
                <Sun size={16} className="text-gold-500" /> Augmentez la luminosité de votre écran à l'entrée
              </p>
            )}
          </div>
        )}
      </Modale>
    </Page>
  );
};

export default TicketsList;
