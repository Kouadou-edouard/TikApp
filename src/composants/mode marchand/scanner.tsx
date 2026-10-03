import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, History, Check, X, Keyboard, ScanLine, ShieldCheck, ArrowRight, SwitchCamera, CameraOff, RotateCcw } from 'lucide-react';
import clsx from 'clsx';
import { db } from "../../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  Timestamp,
  addDoc,
} from "firebase/firestore";
import { Scanner, IScannerError } from '@yudiel/react-qr-scanner';
import { useAuth } from '../../contexte/auth';
import { formaterHeure } from '../../utils/format';
import NavigationBas from '../ui/NavigationBas';
import Bouton, { Spinner } from '../ui/Bouton';
import { EtatVide } from '../ui/Elements';

interface ScanHistoryItem {
  id: string;
  ticketId: string;
  eventId: string;
  date: Date;
  status: 'Validé' | 'Non Valide';
}

interface Resultat {
  valide: boolean;
  motif: string;
  evenement?: string;
  code: string;
}

type CoteCamera = 'environment' | 'user';
const CLE_CAMERA = 'tikapp_camera_scanner';

// Caméra choisie lors de la dernière utilisation sur cet appareil (arrière par défaut)
const lireCamera = (): CoteCamera => {
  try {
    return localStorage.getItem(CLE_CAMERA) === 'user' ? 'user' : 'environment';
  } catch {
    return 'environment';
  }
};

const MESSAGES_CAMERA: Partial<Record<IScannerError['kind'], string>> = {
  'permission-denied': "L'accès à la caméra a été refusé. Autorisez-le dans les réglages du navigateur.",
  'no-camera': 'Aucune caméra détectée sur cet appareil.',
  'in-use': 'La caméra est déjà utilisée par une autre application.',
  'overconstrained': "Cette caméra n'est pas disponible sur cet appareil.",
  'insecure-context': 'La caméra nécessite une connexion sécurisée (https).',
};

const QRScanner: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scanner' | 'history'>('scanner');
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [verification, setVerification] = useState(false);
  const [saisieManuelle, setSaisieManuelle] = useState(false);
  const [codeManuel, setCodeManuel] = useState('');
  const [evenements, setEvenements] = useState<Map<string, string>>(new Map());
  const [camera, setCamera] = useState<CoteCamera>(lireCamera);
  const [erreurCamera, setErreurCamera] = useState<string | null>(null);
  // Incrémenté pour relancer la caméra après une erreur
  const [tentative, setTentative] = useState(0);
  const { user } = useAuth();
  // Route protégée : le marchand est forcément connecté
  const merchantId = user!.uid;

  // Verrou synchrone : un seul billet traité à la fois, même si plusieurs détections arrivent d'affilée
  const occupeRef = useRef(false);
  const evenementsRef = useRef(evenements);
  evenementsRef.current = evenements;

  // 🔁 Charger l'historique de scan et les noms des événements du marchand connecté uniquement
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [historySnap, eventsSnap] = await Promise.all([
          getDocs(query(collection(db, "scanHistory"), where("merchantId", "==", merchantId))),
          getDocs(query(collection(db, "events"), where("userId", "==", merchantId))),
        ]);
        setEvenements(new Map(eventsSnap.docs.map(d => [d.id, d.data().title as string])));
        setScanHistory(historySnap.docs
          .map(d => ({
            id: d.id,
            ticketId: d.data().ticketId,
            eventId: d.data().eventId,
            date: (d.data().timestamp as Timestamp).toDate(),
            status: d.data().status,
          }))
          .sort((a, b) => b.date.getTime() - a.date.getTime()));
      } catch (error) {
        console.error("Erreur lors du chargement de l'historique :", error);
      }
    };
    fetchHistory();
  }, [merchantId]);

  // Enregistre chaque scan (validé ou refusé) dans l'historique du marchand
  const enregistrerScan = useCallback(async (ticketId: string, eventId: string, status: ScanHistoryItem['status']) => {
    const docRef = await addDoc(collection(db, "scanHistory"), {
      merchantId,
      ticketId,
      eventId,
      status,
      timestamp: Timestamp.now(),
    });
    setScanHistory(prev => [{ id: docRef.id, ticketId, eventId, date: new Date(), status }, ...prev]);
  }, [merchantId]);

  // 🎯 Vérifier le ticket scanné
  const handleScan = useCallback(async (brut: string | null) => {
    const result = brut?.trim().toLowerCase();
    // Un seul billet traité à la fois, et pas de nouveau scan tant que le résultat est affiché
    if (!result || occupeRef.current) return;
    occupeRef.current = true;
    setVerification(true);

    const afficher = (r: Resultat) => {
      setResultat(r);
      navigator.vibrate?.(r.valide ? 120 : [80, 60, 80]);
    };

    try {
      // Seuls les billets des événements de ce marchand sont recherchés
      const querySnapshot = await getDocs(
        query(
          collection(db, "tickets"),
          where("ticket_id", "==", result),
          where("merchant_id", "==", merchantId)
        )
      );

      if (querySnapshot.empty) {
        afficher({ valide: false, motif: "Billet inconnu ou destiné à un autre organisateur", code: result });
        await enregistrerScan(result, "", 'Non Valide');
        return;
      }

      const ticketDoc = querySnapshot.docs[0];
      const ticketData = ticketDoc.data();
      const evenement = evenementsRef.current.get(ticketData.event_id);

      if (ticketData.status === "valid") {
        await updateDoc(doc(db, "tickets", ticketDoc.id), { status: "used" });
        afficher({ valide: true, motif: "Bonne soirée !", evenement, code: result });
        await enregistrerScan(ticketData.ticket_id, ticketData.event_id, 'Validé');
      } else {
        afficher({ valide: false, motif: "Ce billet a déjà été utilisé", evenement, code: result });
        await enregistrerScan(ticketData.ticket_id, ticketData.event_id, 'Non Valide');
      }
    } catch (error) {
      console.error("Erreur lors de la vérification du ticket :", error);
      afficher({ valide: false, motif: "Vérification impossible, réessayez", code: result });
    } finally {
      setVerification(false);
    }
  }, [merchantId, enregistrerScan]);

  const scannerSuivant = () => {
    setResultat(null);
    setCodeManuel('');
    occupeRef.current = false;
  };

  const handleErreurCamera = (err: IScannerError) => {
    console.error("Erreur du scanner :", err);
    setErreurCamera(MESSAGES_CAMERA[err.kind] ?? "Impossible d'accéder à la caméra.");
  };

  const changerCamera = () => {
    const nouvelle: CoteCamera = camera === 'environment' ? 'user' : 'environment';
    setCamera(nouvelle);
    setErreurCamera(null);
    try {
      localStorage.setItem(CLE_CAMERA, nouvelle);
    } catch {
      // préférence non mémorisée, sans conséquence
    }
  };

  const relancerCamera = () => {
    setErreurCamera(null);
    setTentative(n => n + 1);
  };

  const validesAujourdhui = scanHistory.filter(s => s.status === 'Validé' && s.date.toDateString() === new Date().toDateString()).length;

  return (
    <div className="min-h-dvh bg-ink-950 text-white" style={{ ['--fond-page' as string]: 'var(--color-ink-950)' }}>
      <main className="mx-auto max-w-xl animate-fade-in px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-36">
        {/* En-tête */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-flame-300 uppercase">Contrôle des entrées</p>
            <h1 className="font-display text-2xl font-bold">Scanner</h1>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white/[0.07] px-3 py-2 ring-1 ring-white/10">
            <ShieldCheck size={18} className="text-emerald-400" />
            <span className="text-sm"><strong className="font-display text-base">{validesAujourdhui}</strong> <span className="text-ink-300">entrée{validesAujourdhui > 1 ? 's' : ''} aujourd'hui</span></span>
          </div>
        </header>

        {/* Onglets */}
        <div className="relative mt-5 grid grid-cols-2 rounded-2xl bg-white/[0.07] p-1 ring-1 ring-white/10" role="tablist">
          <span className={clsx('absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-white transition-transform duration-500 ease-spring', activeTab === 'history' && 'translate-x-full')} />
          {([['scanner', 'Scanner', Camera], ['history', 'Historique', History]] as const).map(([id, label, Icone]) => (
            <button key={id} role="tab" aria-selected={activeTab === id} onClick={() => setActiveTab(id)}
              className={clsx('relative z-10 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors', activeTab === id ? 'text-ink-950' : 'text-ink-300 hover:text-white')}>
              <Icone size={18} />{label}
            </button>
          ))}
        </div>

        {activeTab === 'scanner' ? (
          <section className="mt-6 animate-fade-up">
            {/* Viseur */}
            <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-ink-900 ring-1 ring-white/10">
              {!erreurCamera && (
                <Scanner
                  key={`${camera}-${tentative}`}
                  constraints={{ facingMode: camera }}
                  formats={['qr_code']}
                  onScan={(codes) => codes[0] && handleScan(codes[0].rawValue)}
                  onError={handleErreurCamera}
                  paused={!!resultat}
                  allowMultiple
                  scanDelay={1500}
                  sound={false}
                  components={{ finder: false, torch: false, onOff: false, zoom: false }}
                  styles={{
                    container: { width: '100%', height: '100%' },
                    // La caméra avant s'affiche en miroir, comme un selfie
                    video: { width: '100%', height: '100%', objectFit: 'cover', transform: camera === 'user' ? 'scaleX(-1)' : undefined },
                  }}
                />
              )}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgb(14_11_20/0.65)_72%)]" />
                {/* Coins du cadre */}
                <div className="absolute inset-[16%]">
                  {['top-0 left-0 border-t-4 border-l-4 rounded-tl-3xl', 'top-0 right-0 border-t-4 border-r-4 rounded-tr-3xl', 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-3xl', 'right-0 bottom-0 border-r-4 border-b-4 rounded-br-3xl'].map(position => (
                    <span key={position} className={clsx('absolute size-10 border-flame-500', position)} />
                  ))}
                  {!resultat && (
                    <span className="absolute inset-x-2 h-0.5 animate-scan-line rounded-full bg-flame-400 shadow-[0_0_18px_4px] shadow-flame-500/70" />
                  )}
                </div>
                <p className="absolute inset-x-0 bottom-5 text-center text-sm font-medium text-white/80">
                  {verification ? 'Vérification du billet...' : 'Placez le QR code dans le cadre'}
                </p>
              </div>

              {/* Choix de la caméra */}
              {!resultat && (
                <button
                  onClick={changerCamera}
                  className="absolute top-4 right-4 z-10 flex items-center gap-2 rounded-full bg-ink-950/60 px-3.5 py-2 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur-md transition hover:bg-ink-950/80 active:scale-95"
                  aria-label={`Passer à la caméra ${camera === 'environment' ? 'avant' : 'arrière'}`}
                >
                  <SwitchCamera size={18} className="transition-transform duration-500 ease-spring" style={{ transform: camera === 'user' ? 'rotate(180deg)' : undefined }} />
                  {camera === 'environment' ? 'Arrière' : 'Avant'}
                </button>
              )}

              {/* Caméra indisponible */}
              {erreurCamera && (
                <div className="absolute inset-0 z-10 flex animate-fade-in flex-col items-center justify-center bg-ink-900 p-8 text-center">
                  <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-white/10 text-flame-300"><CameraOff size={28} /></span>
                  <p className="font-semibold">{erreurCamera}</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <Bouton taille="sm" icone={<RotateCcw size={16} />} onClick={relancerCamera}>Réessayer</Bouton>
                    <Bouton taille="sm" variante="clair" icone={<SwitchCamera size={16} />} onClick={changerCamera}>
                      Caméra {camera === 'environment' ? 'avant' : 'arrière'}
                    </Bouton>
                  </div>
                </div>
              )}

              {/* Résultat */}
              {resultat && (
                <div className={clsx(
                  'absolute inset-0 flex animate-fade-in flex-col items-center justify-center p-6 text-center backdrop-blur-sm',
                  resultat.valide ? 'bg-emerald-600/90' : 'bg-rose-600/90'
                )}>
                  <span className="mb-4 flex size-16 animate-pop items-center justify-center rounded-full bg-white/20">
                    {resultat.valide ? <Check size={36} strokeWidth={3} /> : <X size={36} strokeWidth={3} />}
                  </span>
                  <span className="animate-stamp rounded-xl border-4 border-white px-4 py-1 font-display text-2xl font-extrabold tracking-widest uppercase">
                    {resultat.valide ? 'Entrée validée' : 'Refusé'}
                  </span>
                  <p className="mt-5 font-semibold">{resultat.motif}</p>
                  {resultat.evenement && <p className="mt-1 text-sm text-white/80">{resultat.evenement}</p>}
                  <p className="mt-2 font-mono text-xs text-white/70">#{resultat.code.slice(0, 8).toUpperCase()}</p>
                </div>
              )}
              {verification && !resultat && (
                <div className="absolute inset-0 flex items-center justify-center bg-ink-950/50">
                  <Spinner className="size-10 border-[3px] text-flame-400" />
                </div>
              )}
            </div>

            {resultat ? (
              <Bouton taille="lg" pleineLargeur className="mt-5 animate-fade-up" icone={<ScanLine size={20} />} onClick={scannerSuivant}>
                Scanner le billet suivant
              </Bouton>
            ) : saisieManuelle ? (
              <form
                className="mt-5 flex animate-fade-up gap-2"
                onSubmit={(e) => { e.preventDefault(); handleScan(codeManuel); }}
              >
                <input
                  autoFocus
                  value={codeManuel}
                  onChange={(e) => setCodeManuel(e.target.value)}
                  placeholder="Code complet du billet"
                  className="h-12 min-w-0 flex-1 rounded-2xl bg-white/[0.07] px-4 font-mono text-sm text-white ring-1 ring-white/15 outline-none placeholder:text-ink-400 focus:ring-2 focus:ring-flame-500"
                  aria-label="Code du billet"
                />
                <Bouton type="submit" disabled={!codeManuel.trim()} chargement={verification} aria-label="Vérifier le code" icone={<ArrowRight size={20} />} />
              </form>
            ) : (
              <Bouton variante="clair" pleineLargeur className="mt-5" icone={<Keyboard size={18} />} onClick={() => setSaisieManuelle(true)}>
                Saisir le code manuellement
              </Bouton>
            )}
          </section>
        ) : (
          // Historique
          <section className="mt-6">
            {scanHistory.length > 0 ? (
              <ul className="space-y-2.5">
                {scanHistory.map((scan, i) => {
                  const valide = scan.status === 'Validé';
                  return (
                    <li
                      key={scan.id}
                      style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
                      className="flex animate-fade-up items-center gap-3 rounded-2xl bg-white/[0.06] p-3.5 ring-1 ring-white/10"
                    >
                      <span className={clsx('flex size-10 shrink-0 items-center justify-center rounded-xl', valide ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400')}>
                        {valide ? <Check size={20} strokeWidth={3} /> : <X size={20} strokeWidth={3} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{evenements.get(scan.eventId) ?? (scan.eventId ? 'Événement supprimé' : 'Billet inconnu')}</p>
                        <p className="font-mono text-xs text-ink-400">#{scan.ticketId.slice(0, 8).toUpperCase()}</p>
                      </div>
                      <div className="text-right">
                        <p className={clsx('text-sm font-semibold', valide ? 'text-emerald-400' : 'text-rose-400')}>{valide ? 'Validé' : 'Refusé'}</p>
                        <p className="text-xs text-ink-400">{scan.date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })} · {formaterHeure(scan.date)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-3xl bg-paper text-ink-900">
                <EtatVide icone={History} titre="Aucun scan pour le moment" texte="Les billets contrôlés apparaîtront ici." />
              </div>
            )}
          </section>
        )}
      </main>
      <NavigationBas />
    </div>
  );
};

export default QRScanner;
