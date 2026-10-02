import { useState, useEffect, useMemo } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Pencil, Trash2, Plus, Calendar, MapPin, Ticket, CalendarPlus, AlertTriangle, Type, Banknote, Hash, ImageIcon } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../../contexte/auth';
import { ajusterPlacesDisponibles, getPlacesDisponibles } from '../../utils/billets';
import { formaterHeure, formaterMontant, formaterPrix, jourEtMois, versDateHeureLocale } from '../../utils/format';
import Page, { EnTete } from '../ui/Page';
import Bouton from '../ui/Bouton';
import Modale from '../ui/Modale';
import Champ, { Etiquette } from '../ui/Champ';
import { classeChamp } from '../ui/styles';
import { EtatVide, ImageEvenement, Pastille, Squelette } from '../ui/Elements';
import { useNotification } from '../ui/notifications';

// Import Firestore Timestamp
import { Timestamp } from 'firebase/firestore';

// Définition du type EventType
type EventType = {
  id: string;
  title: string;
  description: string;
  date: Timestamp;
  location: string;
  price: number;
  tickets: number;
  availableTickets?: number;
  imageUrl?: string;
  eventType: string;
  category?: string;
};

const PreviewMerchantEvents = () => {
  const [events, setEvents] = useState<EventType[]>([]);
  const [chargement, setChargement] = useState(true);
  const [onglet, setOnglet] = useState<'avenir' | 'passes'>('avenir');
  const [editingEvent, setEditingEvent] = useState<EventType | null>(null);
  const [aSupprimer, setASupprimer] = useState<EventType | null>(null);
  const [enregistrement, setEnregistrement] = useState(false);
  const [updatedTitle, setUpdatedTitle] = useState<string>('');
  const [updatedDate, setUpdatedDate] = useState<string>('');
  const [updatedDescription, setUpdatedDescription] = useState<string>('');
  const [updatedLocation, setUpdatedLocation] = useState<string>('');
  const [updatedPrice, setUpdatedPrice] = useState<string>('');
  const [updatedTickets, setUpdatedTickets] = useState<string>('');
  const [updatedImageUrl, setUpdatedImageUrl] = useState<string>('');
  const [updatedEventType, setUpdatedEventType] = useState<string>('public');

  const navigate = useNavigate();
  const notifier = useNotification();
  const { user: currentUser } = useAuth();

  // 🔹 Chargement des événements de l'utilisateur
  useEffect(() => {
    if (!currentUser) return;
    const fetchEvents = async () => {
      try {
        const q = query(collection(db, 'events'), where('userId', '==', currentUser.uid));
        const querySnapshot = await getDocs(q);
        setEvents(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EventType)));
      } catch (error) {
        console.error("Erreur lors du chargement des événements :", error);
        notifier.erreur("Impossible de charger vos événements.");
      } finally {
        setChargement(false);
      }
    };
    fetchEvents();
  }, [currentUser, notifier]);

  // 🔹 Suppression d'un événement (après confirmation)
  const handleDelete = async () => {
    if (!aSupprimer) return;
    try {
      await deleteDoc(doc(db, 'events', aSupprimer.id));
      setEvents(prev => prev.filter(event => event.id !== aSupprimer.id));
      notifier.succes("Événement supprimé");
    } catch (error) {
      console.error("Erreur lors de la suppression :", error);
      notifier.erreur("La suppression a échoué.");
    } finally {
      setASupprimer(null);
    }
  };

  // 🔹 Passage en mode édition
  const handleEdit = (event: EventType) => {
    setEditingEvent(event);
    setUpdatedTitle(event.title);
    setUpdatedDescription(event.description);
    setUpdatedLocation(event.location);
    setUpdatedPrice(event.price.toString());
    setUpdatedTickets(event.tickets.toString());
    setUpdatedDate(versDateHeureLocale(event.date.toDate()));
    setUpdatedImageUrl(event.imageUrl || '');
    setUpdatedEventType(event.eventType || 'public');
  };

  // 🔹 Mise à jour de l'événement
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;

    const capacite = parseInt(updatedTickets);
    const prix = parseFloat(updatedPrice);
    if (!updatedTitle || !updatedLocation || !updatedDate || !Number.isFinite(capacite) || capacite < 1 || !Number.isFinite(prix) || prix < 0) {
      notifier.erreur("Vérifiez les champs : titre, lieu, date, prix et capacité sont obligatoires.");
      return;
    }

    setEnregistrement(true);
    try {
      const updatedEvent = {
        title: updatedTitle,
        description: updatedDescription,
        location: updatedLocation,
        price: prix,
        tickets: capacite,
        availableTickets: ajusterPlacesDisponibles(editingEvent, capacite),
        date: Timestamp.fromDate(new Date(updatedDate)),
        eventType: updatedEventType,
        imageUrl: updatedImageUrl,
      };

      await updateDoc(doc(db, 'events', editingEvent.id), updatedEvent);
      setEvents(prev => prev.map(event => (event.id === editingEvent.id ? { ...event, ...updatedEvent } : event)));
      setEditingEvent(null);
      notifier.succes("Événement mis à jour");
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
      notifier.erreur("La mise à jour a échoué.");
    } finally {
      setEnregistrement(false);
    }
  };

  const { aVenir, passes } = useMemo(() => {
    const debutAujourdhui = new Date();
    debutAujourdhui.setHours(0, 0, 0, 0);
    const trie = [...events].sort((a, b) => a.date.toMillis() - b.date.toMillis());
    return {
      aVenir: trie.filter(e => e.date.toDate() >= debutAujourdhui),
      passes: trie.filter(e => e.date.toDate() < debutAujourdhui).reverse(),
    };
  }, [events]);

  const affiches = onglet === 'avenir' ? aVenir : passes;
  const vendusASupprimer = aSupprimer ? Math.max(0, aSupprimer.tickets - getPlacesDisponibles(aSupprimer)) : 0;

  return (
    <Page largeur="lg">
      <EnTete
        titre="Mes événements"
        sousTitre={chargement ? 'Chargement...' : `${events.length} événement${events.length > 1 ? 's' : ''} au total`}
        actions={<Bouton taille="sm" icone={<Plus size={18} />} onClick={() => navigate('/create-event')}>Créer</Bouton>}
      />

      {/* Onglets */}
      <div className="relative mb-5 grid grid-cols-2 rounded-2xl bg-ink-100 p-1" role="tablist">
        <span className={clsx('absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-sm transition-transform duration-500 ease-spring', onglet === 'passes' && 'translate-x-full')} />
        {([['avenir', 'À venir', aVenir.length], ['passes', 'Passés', passes.length]] as const).map(([id, label, nombre]) => (
          <button key={id} role="tab" aria-selected={onglet === id} onClick={() => setOnglet(id)}
            className={clsx('relative z-10 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors', onglet === id ? 'text-ink-950' : 'text-ink-500')}>
            {label}
            <span className={clsx('rounded-full px-2 text-xs', onglet === id ? 'bg-flame-500 text-white' : 'bg-ink-200 text-ink-500')}>{nombre}</span>
          </button>
        ))}
      </div>

      {chargement ? (
        <div className="space-y-4">{[0, 1, 2].map(i => <Squelette key={i} className="h-40 rounded-3xl" />)}</div>
      ) : affiches.length === 0 ? (
        <EtatVide
          icone={CalendarPlus}
          titre={onglet === 'avenir' ? 'Aucun événement à venir' : 'Aucun événement passé'}
          texte={onglet === 'avenir' ? 'Publiez votre premier événement et commencez à vendre vos billets.' : 'Vos événements terminés seront archivés ici.'}
          action={onglet === 'avenir' && <Bouton icone={<Plus size={18} />} onClick={() => navigate('/create-event')}>Créer un événement</Bouton>}
        />
      ) : (
        <div key={onglet} className="space-y-4">
          {affiches.map((event, i) => {
            const date = event.date.toDate();
            const { jour, mois } = jourEtMois(date);
            const restantes = getPlacesDisponibles(event);
            const vendus = Math.max(0, event.tickets - restantes);
            const remplissage = event.tickets > 0 ? Math.round((vendus / event.tickets) * 100) : 0;
            return (
              <article
                key={event.id}
                style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                className="animate-fade-up overflow-hidden rounded-3xl bg-white ring-1 ring-ink-100 transition-shadow duration-300 hover:shadow-lg"
              >
                <div className="flex gap-4 p-4">
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl sm:size-28">
                    <ImageEvenement src={event.imageUrl} titre={event.title} className="size-full" />
                    <div className="absolute bottom-1.5 left-1.5 rounded-lg bg-white/95 px-1.5 py-0.5 text-center shadow">
                      <span className="block font-display text-sm leading-none font-extrabold text-ink-950">{jour}</span>
                      <span className="block text-[9px] font-bold text-flame-600">{mois}</span>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="line-clamp-2 font-display text-lg leading-snug font-bold text-ink-950">{event.title}</h2>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => handleEdit(event)} className="flex size-9 items-center justify-center rounded-xl text-ink-500 transition hover:bg-ink-100 hover:text-ink-900" aria-label={`Modifier ${event.title}`}>
                          <Pencil size={17} />
                        </button>
                        <button onClick={() => setASupprimer(event)} className="flex size-9 items-center justify-center rounded-xl text-ink-500 transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Supprimer ${event.title}`}>
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-500">
                      <span className="flex items-center gap-1"><Calendar size={14} />{formaterHeure(date)}</span>
                      <span className="flex min-w-0 items-center gap-1"><MapPin size={14} className="shrink-0" /><span className="truncate">{event.location}</span></span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Pastille ton={event.eventType === 'private' ? 'sombre' : 'gris'}>{event.eventType === 'private' ? 'Privé' : 'Public'}</Pastille>
                      <Pastille ton="flame">{formaterPrix(event.price)}</Pastille>
                    </div>
                  </div>
                </div>
                {/* Ventes */}
                <div className="border-t border-dashed border-ink-100 bg-ink-50/60 px-4 py-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 font-semibold text-ink-800"><Ticket size={15} className="text-flame-500" />{vendus} / {event.tickets} vendus</span>
                    <span className="font-display font-bold text-ink-950">{formaterMontant(vendus * event.price)}</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-100">
                    <div className="h-full rounded-full bg-gradient-to-r from-flame-500 to-gold-400 transition-[width] duration-1000 ease-spring" style={{ width: `${remplissage}%` }} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modification */}
      <Modale
        ouverte={!!editingEvent}
        onFermer={() => setEditingEvent(null)}
        titre="Modifier l'événement"
        pied={
          <>
            <Bouton variante="secondaire" pleineLargeur onClick={() => setEditingEvent(null)}>Annuler</Bouton>
            <Bouton type="submit" form="form-modification" pleineLargeur chargement={enregistrement}>Enregistrer</Bouton>
          </>
        }
      >
        <form id="form-modification" onSubmit={handleUpdate} className="space-y-4 pb-2">
          <Champ label="Titre" icone={Type} name="title" value={updatedTitle} onChange={(e) => setUpdatedTitle(e.target.value)} required />
          <Champ label="Lieu" icone={MapPin} name="location" value={updatedLocation} onChange={(e) => setUpdatedLocation(e.target.value)} required />
          <div>
            <Etiquette htmlFor="description">Description</Etiquette>
            <textarea id="description" className={clsx(classeChamp, 'min-h-28 py-3')} value={updatedDescription} onChange={(e) => setUpdatedDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Champ label="Prix (FCFA)" icone={Banknote} type="number" min={0} name="price" value={updatedPrice} onChange={(e) => setUpdatedPrice(e.target.value)} required />
            <Champ label="Capacité" icone={Hash} type="number" min={1} name="tickets" value={updatedTickets} onChange={(e) => setUpdatedTickets(e.target.value)} required />
          </div>
          <Champ label="Date et heure" icone={Calendar} type="datetime-local" name="date" value={updatedDate} onChange={(e) => setUpdatedDate(e.target.value)} required />
          <Champ label="URL de l'image" icone={ImageIcon} type="url" name="imageUrl" placeholder="https://..." value={updatedImageUrl} onChange={(e) => setUpdatedImageUrl(e.target.value)} />
          <div>
            <Etiquette htmlFor="eventType">Type d'événement</Etiquette>
            <select id="eventType" className={clsx(classeChamp, 'h-12')} value={updatedEventType} onChange={(e) => setUpdatedEventType(e.target.value)}>
              <option value="public">Public</option>
              <option value="private">Privé</option>
            </select>
          </div>
        </form>
      </Modale>

      {/* Confirmation de suppression */}
      <Modale
        ouverte={!!aSupprimer}
        onFermer={() => setASupprimer(null)}
        titre="Supprimer l'événement ?"
        pied={
          <>
            <Bouton variante="secondaire" pleineLargeur onClick={() => setASupprimer(null)}>Annuler</Bouton>
            <Bouton variante="danger" pleineLargeur onClick={handleDelete} icone={<Trash2 size={18} />}>Supprimer</Bouton>
          </>
        }
      >
        <p className="text-ink-600">« {aSupprimer?.title} » sera retiré du catalogue. Cette action est définitive.</p>
        {vendusASupprimer > 0 && (
          <div className="mt-4 flex gap-3 rounded-2xl bg-gold-200/50 p-4 text-sm text-ink-800 ring-1 ring-gold-300">
            <AlertTriangle size={20} className="shrink-0 text-gold-500" />
            <p><strong>{vendusASupprimer} billet{vendusASupprimer > 1 ? 's ont' : ' a'} déjà été vendu{vendusASupprimer > 1 ? 's' : ''}.</strong> Pensez à prévenir les acheteurs.</p>
          </div>
        )}
      </Modale>
    </Page>
  );
};

export default PreviewMerchantEvents;
