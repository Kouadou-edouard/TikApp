import { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, addDoc, doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, MapPin, Banknote, Hash, Image as ImageIcon, Sparkles, Type, Eye } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../../contexte/auth';
import { ajusterPlacesDisponibles } from '../../utils/billets';
import { formaterHeure, formaterPrix, jourEtMois, versDateHeureLocale } from '../../utils/format';
import Page, { EnTete } from '../ui/Page';
import Bouton from '../ui/Bouton';
import Champ, { Etiquette } from '../ui/Champ';
import { classeChamp } from '../ui/styles';
import { ImageEvenement, Pastille } from '../ui/Elements';
import { useNotification } from '../ui/notifications';

const CATEGORIES = ['Concert', 'Festival', 'Soirée', 'Théâtre', 'Sport', 'Conférence', 'Autre'];

const PreviewCreateEvent = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Concert');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [tickets, setTickets] = useState('');
  const [eventType, setEventType] = useState<'public' | 'private'>('public');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [enregistrement, setEnregistrement] = useState(false);

  const navigate = useNavigate();
  const notifier = useNotification();
  const { eventId } = useParams();
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (eventId) {
      const fetchEvent = async () => {
        const eventSnap = await getDoc(doc(db, 'events', eventId));
        if (eventSnap.exists()) {
          const data = eventSnap.data();
          setTitle(data.title);
          setDescription(data.description);
          setCategory(data.category || 'Autre');
          setDate(versDateHeureLocale(data.date.toDate()));
          setLocation(data.location);
          setPrice(String(data.price));
          setTickets(String(data.tickets));
          setEventType(data.eventType || 'public');
          setImageUrl(data.imageUrl || '');
        }
      };
      fetchEvent();
    }
  }, [eventId]);

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !date || !location || price === '' || !tickets) {
      notifier.erreur('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    if (parseInt(tickets) < 1) {
      notifier.erreur('La capacité doit être d’au moins 1 place.');
      return;
    }
    if (!currentUser) {
      notifier.erreur('Utilisateur non authentifié.');
      return;
    }

    setEnregistrement(true);
    try {
      if (eventId) {
        const eventSnap = await getDoc(doc(db, 'events', eventId));
        const capacite = parseInt(tickets);
        await updateDoc(doc(db, 'events', eventId), {
          title,
          description,
          category,
          date: Timestamp.fromDate(new Date(date)),
          location,
          price: parseFloat(price),
          tickets: capacite,
          availableTickets: ajusterPlacesDisponibles(eventSnap.data() ?? {}, capacite),
          eventType,
          imageUrl,
        });
        notifier.succes('Événement mis à jour');
      } else {
        await addDoc(collection(db, 'events'), {
          title,
          description,
          category,
          date: Timestamp.fromDate(new Date(date)),
          location,
          price: parseFloat(price),
          tickets: parseInt(tickets),
          availableTickets: parseInt(tickets),
          eventType,
          imageUrl,
          userId: currentUser.uid,
          createdAt: Timestamp.now(),
        });
        notifier.succes('Votre événement est en ligne !');
      }
      navigate('/events');
    } catch (error) {
      console.error("Erreur lors de l'enregistrement de l'événement :", error);
      notifier.erreur("L'enregistrement a échoué, réessayez.");
    } finally {
      setEnregistrement(false);
    }
  };

  const dateApercu = date ? new Date(date) : null;

  // Aperçu en direct de la carte dans le catalogue
  const apercu = (
    <div className="overflow-hidden rounded-3xl bg-white shadow-ticket ring-1 ring-ink-100">
      <div className="relative h-40">
        <ImageEvenement key={imageUrl} src={imageUrl} titre={title || 'Événement'} className="size-full" />
        {dateApercu && (
          <div className="absolute top-3 left-3 flex w-14 flex-col items-center rounded-2xl bg-white/95 py-1.5 shadow-lg">
            <span className="font-display text-xl leading-none font-extrabold text-ink-950">{jourEtMois(dateApercu).jour}</span>
            <span className="text-[10px] font-bold tracking-wider text-flame-600">{jourEtMois(dateApercu).mois}</span>
          </div>
        )}
      </div>
      <div className="px-5 pt-4 pb-5">
        <span className="text-xs font-semibold tracking-wider text-flame-600 uppercase">{category}</span>
        <h3 className="line-clamp-1 font-display text-lg font-bold text-ink-950">{title || 'Titre de votre événement'}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-500"><MapPin size={14} />{location || 'Lieu'}{dateApercu && ` · ${formaterHeure(dateApercu)}`}</p>
        <div className="my-4 perforation text-ink-100" />
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-bold text-ink-950">{price !== '' ? formaterPrix(Number(price)) : '— FCFA'}</span>
          {tickets && <Pastille ton="gris">{tickets} places</Pastille>}
        </div>
      </div>
    </div>
  );

  return (
    <Page navigation={false} largeur="xl">
      <EnTete titre={eventId ? 'Modifier l’événement' : 'Nouvel événement'} sousTitre="Les champs marqués * sont obligatoires" retour="/events" />

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <form onSubmit={handleSaveEvent} className="animate-fade-up space-y-8">
          {/* Informations */}
          <section className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-ink-100 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-950"><Sparkles size={18} className="text-flame-500" />L'événement</h2>
            <Champ label="Titre *" icone={Type} name="title" placeholder="Ex : Nuit du Jazz au Plateau" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <div>
              <Etiquette>Catégorie</Etiquette>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={clsx(
                      'rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300',
                      category === cat ? 'bg-ink-950 text-white shadow-md' : 'bg-ink-50 text-ink-600 ring-1 ring-ink-100 hover:ring-ink-300'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Etiquette htmlFor="description">Description *</Etiquette>
              <textarea
                id="description"
                className={clsx(classeChamp, 'min-h-32 py-3')}
                placeholder="Programme, artistes, dress code, accès..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
          </section>

          {/* Date et lieu */}
          <section className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-ink-100 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-950"><Calendar size={18} className="text-flame-500" />Quand et où</h2>
            <Champ label="Date et heure *" icone={Calendar} type="datetime-local" name="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            <Champ label="Lieu *" icone={MapPin} name="location" placeholder="Ex : Palais de la Culture, Abidjan" value={location} onChange={(e) => setLocation(e.target.value)} required />
          </section>

          {/* Billetterie */}
          <section className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-ink-100 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-950"><Banknote size={18} className="text-flame-500" />Billetterie</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Champ label="Prix du billet (FCFA) *" icone={Banknote} type="number" min={0} name="price" placeholder="5000" value={price} onChange={(e) => setPrice(e.target.value)} required />
              <Champ label="Nombre de places *" icone={Hash} type="number" min={1} name="tickets" placeholder="100" value={tickets} onChange={(e) => setTickets(e.target.value)} required />
            </div>
            <div>
              <Etiquette>Type d'événement</Etiquette>
              <div className="grid grid-cols-2 gap-3">
                {([['public', 'Public', 'Ouvert à tous'], ['private', 'Privé', 'Sur invitation']] as const).map(([id, label, aide]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setEventType(id)}
                    className={clsx(
                      'rounded-2xl p-4 text-left ring-1 transition-all duration-300',
                      eventType === id ? 'bg-flame-50 ring-2 ring-flame-500' : 'bg-white ring-ink-200 hover:ring-ink-300'
                    )}
                    aria-pressed={eventType === id}
                  >
                    <span className="block font-semibold text-ink-900">{label}</span>
                    <span className="text-sm text-ink-500">{aide}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Visuel */}
          <section className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-ink-100 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-950"><ImageIcon size={18} className="text-flame-500" />Affiche</h2>
            <Champ label="Lien de l'image" icone={ImageIcon} type="url" name="imageUrl" placeholder="https://..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
            <p className="text-sm text-ink-500">Sans image, une affiche aux couleurs de TikApp est générée automatiquement.</p>
          </section>

          <div className="lg:hidden">
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink-950"><Eye size={18} className="text-flame-500" />Aperçu</h2>
            {apercu}
          </div>

          <Bouton type="submit" taille="lg" pleineLargeur chargement={enregistrement}>
            {eventId ? 'Enregistrer les modifications' : 'Publier l’événement'}
          </Bouton>
        </form>

        {/* Aperçu (grand écran) */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 animate-fade-up [animation-delay:150ms]">
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink-950"><Eye size={18} className="text-flame-500" />Aperçu dans le catalogue</h2>
            {apercu}
          </div>
        </aside>
      </div>
    </Page>
  );
};

export default PreviewCreateEvent;
