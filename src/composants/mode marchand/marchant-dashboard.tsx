import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TrendingUp, TrendingDown, Ticket, Plus, ScanLine, Receipt, Wallet, ArrowUpRight, LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexte/auth';
import { getPlacesDisponibles } from '../../utils/billets';
import { formaterMontant } from '../../utils/format';
import Page from '../ui/Page';
import Logo from '../ui/Logo';
import Compteur from '../ui/Compteur';
import { EtatVide, Pastille, Squelette } from '../ui/Elements';

interface Vente {
  date: Date;
  montant: number;
  evenement: string;
  utilise: boolean;
}

const PERIODES = ['7j', '30j', '90j'] as const;
type Periode = typeof PERIODES[number];
const JOURS_PAR_PERIODE: Record<Periode, number> = { '7j': 7, '30j': 30, '90j': 90 };

const debutDuJour = (date: Date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Évolution en % par rapport à la période précédente (null si rien à comparer)
const evolution = (actuel: number, precedent: number): number | null =>
  precedent > 0 ? Math.round(((actuel - precedent) / precedent) * 1000) / 10 : null;

const Tendance = ({ valeur, clair }: { valeur: number | null; clair?: boolean }) => {
  if (valeur === null) return <span className={clsx('text-xs', clair ? 'text-ink-400' : 'text-ink-400')}>—</span>;
  const hausse = valeur >= 0;
  const Icone = hausse ? TrendingUp : TrendingDown;
  return (
    <span className={clsx(
      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
      hausse ? (clair ? 'bg-emerald-400/15 text-emerald-300' : 'bg-emerald-50 text-emerald-700') : (clair ? 'bg-rose-400/15 text-rose-300' : 'bg-rose-50 text-rose-700')
    )}>
      <Icone size={13} />{Math.abs(valeur)}%
    </span>
  );
};

const CarteIndicateur = ({ titre, children, icone: Icone, pied, delai }: { titre: string; children: React.ReactNode; icone: LucideIcon; pied?: React.ReactNode; delai: number }) => (
  <div className="animate-fade-up rounded-3xl bg-white p-5 ring-1 ring-ink-100" style={{ animationDelay: `${delai}ms` }}>
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-ink-500">{titre}</span>
      <span className="flex size-9 items-center justify-center rounded-xl bg-flame-50 text-flame-600"><Icone size={18} /></span>
    </div>
    <div className="mt-3 font-display text-2xl font-bold text-ink-950">{children}</div>
    {pied && <div className="mt-2">{pied}</div>}
  </div>
);

// Anneau de progression pour le taux de remplissage
const Anneau = ({ pourcentage }: { pourcentage: number }) => {
  const rayon = 34;
  const circonference = 2 * Math.PI * rayon;
  return (
    <svg viewBox="0 0 80 80" className="size-20 -rotate-90">
      <circle cx="40" cy="40" r={rayon} fill="none" strokeWidth="8" className="stroke-ink-100" />
      <circle
        cx="40" cy="40" r={rayon} fill="none" strokeWidth="8" strokeLinecap="round"
        className="stroke-flame-500 transition-[stroke-dashoffset] duration-1000 ease-spring"
        strokeDasharray={circonference}
        strokeDashoffset={circonference * (1 - pourcentage / 100)}
      />
    </svg>
  );
};

const InfoBulle = ({ active, payload, label, serie }: { active?: boolean; payload?: { value: number }[]; label?: string; serie: 'ventes' | 'tickets' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-ink-950 px-3 py-2 text-white shadow-xl">
      <p className="text-xs text-ink-400">{label}</p>
      <p className="font-display font-bold">{serie === 'ventes' ? formaterMontant(payload[0].value) : `${payload[0].value} billet${payload[0].value > 1 ? 's' : ''}`}</p>
    </div>
  );
};

const MerchantDashboard = () => {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<Periode>('7j');
  const [serie, setSerie] = useState<'ventes' | 'tickets'>('ventes');

  const { user } = useAuth();
  const [ventes, setVentes] = useState<Vente[]>([]);
  const [capaciteTotale, setCapaciteTotale] = useState(0);
  const [placesVendues, setPlacesVendues] = useState(0);
  const [nombreEvenements, setNombreEvenements] = useState(0);
  const [chargement, setChargement] = useState(true);

  // Chargement des événements et des billets vendus du marchand connecté uniquement
  useEffect(() => {
    if (!user) return;
    const chargerDonnees = async () => {
      try {
        const [eventsSnap, ticketsSnap] = await Promise.all([
          getDocs(query(collection(db, 'events'), where('userId', '==', user.uid))),
          getDocs(query(collection(db, 'tickets'), where('merchant_id', '==', user.uid))),
        ]);

        const evenements = new Map(eventsSnap.docs.map(d => [d.id, d.data()]));
        let capacite = 0;
        let vendues = 0;
        evenements.forEach(event => {
          const total = Number.isFinite(event.tickets) ? event.tickets : 0;
          capacite += total;
          vendues += Math.max(0, total - getPlacesDisponibles(event));
        });
        setCapaciteTotale(capacite);
        setPlacesVendues(vendues);
        setNombreEvenements(evenements.size);

        setVentes(ticketsSnap.docs
          .map(d => d.data())
          .filter(t => t.purchasedAt)
          .map(t => {
            const event = evenements.get(t.event_id);
            return {
              date: t.purchasedAt.toDate(),
              montant: Number(t.price ?? event?.price ?? 0),
              evenement: event?.title ?? 'Événement supprimé',
              utilise: t.status === 'used',
            };
          })
          .sort((a, b) => b.date.getTime() - a.date.getTime()));
      } catch (error) {
        console.error('Erreur lors du chargement du tableau de bord :', error);
      } finally {
        setChargement(false);
      }
    };
    chargerDonnees();
  }, [user]);

  const { salesData, stats } = useMemo(() => {
    const jours = JOURS_PAR_PERIODE[timeRange];
    const debutPeriode = debutDuJour(new Date());
    debutPeriode.setDate(debutPeriode.getDate() - (jours - 1));
    const debutPeriodePrecedente = new Date(debutPeriode);
    debutPeriodePrecedente.setDate(debutPeriodePrecedente.getDate() - jours);

    const periode = ventes.filter(v => v.date >= debutPeriode);
    const precedente = ventes.filter(v => v.date >= debutPeriodePrecedente && v.date < debutPeriode);
    const somme = (liste: Vente[]) => liste.reduce((total, v) => total + v.montant, 0);

    // Un point par jour de la période, même sans vente
    const parJour = new Map<string, { date: string; ventes: number; tickets: number }>();
    for (let i = 0; i < jours; i++) {
      const jour = new Date(debutPeriode);
      jour.setDate(jour.getDate() + i);
      const cle = jour.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
      parJour.set(cle, { date: cle, ventes: 0, tickets: 0 });
    }
    periode.forEach(v => {
      const point = parJour.get(v.date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }));
      if (point) {
        point.ventes += v.montant;
        point.tickets += 1;
      }
    });

    return {
      salesData: Array.from(parJour.values()),
      stats: {
        recettesTotales: somme(ventes),
        ventesPeriode: somme(periode),
        ticketsPeriode: periode.length,
        tauxRemplissage: capaciteTotale > 0 ? Math.round((placesVendues / capaciteTotale) * 100) : 0,
        evolution: {
          ventes: evolution(somme(periode), somme(precedente)),
          tickets: evolution(periode.length, precedente.length),
        },
      },
    };
  }, [ventes, timeRange, capaciteTotale, placesVendues]);

  return (
    <Page largeur="xl">
      {/* En-tête */}
      <header className="flex items-center justify-between pt-[max(1rem,env(safe-area-inset-top))] pb-4">
        <Logo taille={32} />
        <Pastille ton="sombre" className="bg-ink-950">Mode marchand</Pastille>
      </header>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="animate-fade-up">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink-950">Tableau de bord</h1>
          <p className="text-ink-500">{nombreEvenements} événement{nombreEvenements > 1 ? 's' : ''} publié{nombreEvenements > 1 ? 's' : ''}</p>
        </div>
        {/* Période */}
        <div className="relative grid grid-cols-3 rounded-2xl bg-ink-100 p-1" role="tablist" aria-label="Période">
          <span
            className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-xl bg-white shadow-sm transition-transform duration-500 ease-spring"
            style={{ transform: `translateX(${PERIODES.indexOf(timeRange) * 100}%)` }}
          />
          {PERIODES.map(range => (
            <button
              key={range}
              role="tab"
              aria-selected={timeRange === range}
              onClick={() => setTimeRange(range)}
              className={clsx('relative z-10 px-4 py-2 text-sm font-semibold transition-colors', timeRange === range ? 'text-ink-950' : 'text-ink-500')}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {chargement ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Squelette className="h-48 rounded-[2rem] lg:col-span-2" />
          <Squelette className="h-48 rounded-[2rem]" />
          <Squelette className="h-80 rounded-[2rem] lg:col-span-3" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Recettes */}
            <section className="relative animate-fade-up overflow-hidden rounded-[2rem] bg-ink-950 p-6 text-white lg:col-span-2">
              <div className="absolute -top-24 -right-10 size-72 animate-glow rounded-full bg-flame-500/30 blur-3xl" />
              <div className="absolute inset-0 grain opacity-40" />
              <div className="relative">
                <div className="flex items-center gap-2 text-sm text-ink-300"><Wallet size={16} className="text-flame-300" />Recettes totales</div>
                <p className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                  <Compteur valeur={stats.recettesTotales} format={formaterMontant} />
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                  <span className="text-ink-300">Sur {timeRange} :</span>
                  <span className="font-semibold"><Compteur valeur={stats.ventesPeriode} format={formaterMontant} /></span>
                  <Tendance valeur={stats.evolution.ventes} clair />
                </div>
                <p className="mt-4 text-xs text-ink-500">Paiements simulés · tous événements confondus</p>
              </div>
            </section>

            {/* Actions rapides */}
            <section className="grid animate-fade-up grid-cols-2 gap-4 [animation-delay:80ms] lg:grid-cols-1">
              <button onClick={() => navigate('/create-event')} className="group flex flex-col justify-between rounded-[2rem] bg-flame-500 p-5 text-left text-white shadow-glow transition-all duration-500 ease-spring hover:-translate-y-1 hover:bg-flame-600">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-white/20 transition-transform duration-500 ease-spring group-hover:rotate-90"><Plus size={22} /></span>
                <span className="mt-6 font-display text-lg leading-tight font-bold">Créer un événement</span>
              </button>
              <button onClick={() => navigate('/scanner')} className="group flex flex-col justify-between rounded-[2rem] bg-white p-5 text-left ring-1 ring-ink-100 transition-all duration-500 ease-spring hover:-translate-y-1 hover:shadow-xl">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-ink-950 text-white"><ScanLine size={22} /></span>
                <span className="mt-6 font-display text-lg leading-tight font-bold text-ink-950">Contrôler les entrées</span>
              </button>
            </section>
          </div>

          {/* Indicateurs */}
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
            <CarteIndicateur titre={`Billets vendus (${timeRange})`} icone={Ticket} pied={<Tendance valeur={stats.evolution.tickets} />} delai={120}>
              <Compteur valeur={stats.ticketsPeriode} />
            </CarteIndicateur>
            <CarteIndicateur titre="Panier moyen" icone={Receipt} pied={<span className="text-xs text-ink-400">par billet sur {timeRange}</span>} delai={160}>
              <Compteur valeur={stats.ticketsPeriode ? Math.round(stats.ventesPeriode / stats.ticketsPeriode) : 0} format={formaterMontant} />
            </CarteIndicateur>
            <div className="col-span-2 flex animate-fade-up items-center gap-5 rounded-3xl bg-white p-5 ring-1 ring-ink-100 [animation-delay:200ms] lg:col-span-1">
              <div className="relative">
                <Anneau pourcentage={stats.tauxRemplissage} />
                <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-bold text-ink-950">{stats.tauxRemplissage}%</span>
              </div>
              <div>
                <p className="text-sm font-medium text-ink-500">Taux de remplissage</p>
                <p className="mt-1 font-display text-xl font-bold text-ink-950">{placesVendues} / {capaciteTotale}</p>
                <p className="text-xs text-ink-400">places vendues</p>
              </div>
            </div>
          </div>

          {/* Graphique */}
          <section className="mt-4 animate-fade-up rounded-[2rem] bg-white p-5 ring-1 ring-ink-100 [animation-delay:240ms] sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-ink-950">Évolution des ventes</h2>
              <div className="flex rounded-xl bg-ink-100 p-1 text-xs font-semibold">
                {([['ventes', 'Recettes'], ['tickets', 'Billets']] as const).map(([id, label]) => (
                  <button key={id} onClick={() => setSerie(id)} className={clsx('rounded-lg px-3 py-1.5 transition-all', serie === id ? 'bg-white text-ink-950 shadow-sm' : 'text-ink-500')}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="degradeVentes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF5A2C" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#FF5A2C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="#ECEAF1" vertical={false} />
                  <XAxis dataKey="date" stroke="#8A82A0" fontSize={12} tickLine={false} axisLine={false} minTickGap={16} />
                  <YAxis stroke="#8A82A0" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false}
                    tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
                  <Tooltip content={<InfoBulle serie={serie} />} cursor={{ stroke: '#FF5A2C', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <Area
                    key={serie}
                    type="monotone"
                    dataKey={serie}
                    stroke="#FF5A2C"
                    strokeWidth={3}
                    fill="url(#degradeVentes)"
                    activeDot={{ r: 6, fill: '#FF5A2C', stroke: '#fff', strokeWidth: 3 }}
                    animationDuration={900}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Dernières ventes */}
          <section className="mt-4 animate-fade-up rounded-[2rem] bg-white p-5 ring-1 ring-ink-100 [animation-delay:280ms] sm:p-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink-950">Dernières ventes</h2>
              <button onClick={() => navigate('/events')} className="flex items-center gap-1 text-sm font-semibold text-flame-600 hover:text-flame-700">
                Mes événements <ArrowUpRight size={16} />
              </button>
            </div>
            {ventes.length === 0 ? (
              <EtatVide icone={Ticket} titre="Aucune vente pour le moment" texte="Vos ventes apparaîtront ici dès le premier billet acheté." />
            ) : (
              <ul className="divide-y divide-ink-100">
                {ventes.slice(0, 6).map((vente, idx) => (
                  <li key={idx} className="flex items-center gap-3 py-3">
                    <span className={clsx('flex size-10 shrink-0 items-center justify-center rounded-xl', vente.utilise ? 'bg-emerald-50 text-emerald-600' : 'bg-flame-50 text-flame-600')}>
                      <Ticket size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink-900">{vente.evenement}</p>
                      <p className="text-xs text-ink-400">{vente.date.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display font-bold text-ink-950">+{formaterMontant(vente.montant)}</p>
                      <p className={clsx('text-xs font-medium', vente.utilise ? 'text-emerald-600' : 'text-ink-400')}>{vente.utilise ? 'Entrée validée' : 'Non utilisé'}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </Page>
  );
};

export default MerchantDashboard;
