import React, { useState, useEffect } from "react";
import { Smartphone, Check, Ticket, Lock, Compass, ArrowRight, QrCode, CalendarDays, MapPin } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import clsx from "clsx";
import { db } from "../../firebase";
import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { useAuth } from "../../contexte/auth";
import { getPlacesDisponibles, getQrCodeUrl } from "../../utils/billets";
import { formaterDateLongue, formaterHeure, formaterMontant } from "../../utils/format";
import Page, { EnTete } from "../ui/Page";
import Bouton, { Spinner } from "../ui/Bouton";
import { Confettis, Pastille } from "../ui/Elements";
import { useNotification } from "../ui/notifications";
import { LogoMarque } from "../ui/Logo";

const OPERATEURS = [
  { id: "orange", nom: "Orange Money", couleur: "bg-[#FF7900]" },
  { id: "mtn", nom: "MTN MoMo", couleur: "bg-[#FFCC00] text-ink-950" },
  { id: "moov", nom: "Moov Money", couleur: "bg-[#0066B3]" },
  { id: "wave", nom: "Wave", couleur: "bg-[#1DC8F2]" },
];

const ETAPES_TRAITEMENT = ["Connexion à l'opérateur", "Confirmation du paiement", "Émission de vos billets"];
const DUREE_ETAPE = 900;

// Regroupe les chiffres du numéro par paires : 07 00 00 00 00
const formaterTelephone = (valeur: string) => valeur.replace(/\D/g, "").slice(0, 10).replace(/(\d{2})(?=\d)/g, "$1 ");

const PaymentProcess: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const notifier = useNotification();
  const { eventId, ticketCount, totalPrice, eventTitle, eventDate, eventLocation } = location.state || {};

  // Route protégée : l'utilisateur est forcément connecté ici
  const userId = useAuth().user?.uid;
  const [paymentStep, setPaymentStep] = useState<"method" | "number" | "success">("method");
  const [operateur, setOperateur] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [etapeTraitement, setEtapeTraitement] = useState(0);

  // ➔ Vérification de l'existence de state dans le location
  useEffect(() => {
    if (!location.state) {
      navigate("/discovery-event");
    }
  }, [location, navigate]);

  // ➔ Fonction de paiement (simulé : les billets sont émis directement)
  const handlePayment = async () => {
    if (!userId || !eventId) {
      notifier.erreur("Utilisateur ou événement introuvable.");
      return;
    }

    setIsLoading(true);
    setEtapeTraitement(0);
    // Progression visuelle des étapes pendant l'enregistrement
    const minuteur = setInterval(() => setEtapeTraitement(e => Math.min(e + 1, ETAPES_TRAITEMENT.length - 1)), DUREE_ETAPE);

    try {
      const enregistrement = (async () => {
        const eventRef = doc(db, "events", eventId);
        const eventSnap = await getDoc(eventRef);

        if (!eventSnap.exists()) {
          throw new Error("Événement introuvable !");
        }

        const eventData = eventSnap.data();
        if (eventData.userId === userId) {
          throw new Error("Vous ne pouvez pas acheter de billets pour votre propre événement !");
        }
        const placesDisponibles = getPlacesDisponibles(eventData);
        if (placesDisponibles < ticketCount) {
          throw new Error("Pas assez de places disponibles !");
        }

        // ➔ Créer les tickets dans Firestore
        for (let i = 0; i < ticketCount; i++) {
          const ticketId = uuidv4();
          await addDoc(collection(db, "tickets"), {
            ticket_id: ticketId,
            event_id: eventId,
            user_id: userId,
            // Propriétaire de l'événement : lui seul pourra lire et scanner ce billet
            merchant_id: eventData.userId,
            price: eventData.price,
            qrcode: getQrCodeUrl(ticketId),
            status: "valid",
            purchasedAt: serverTimestamp(),
          });
        }

        // ➔ Mise à jour du nombre de tickets disponibles
        await updateDoc(eventRef, {
          availableTickets: placesDisponibles - ticketCount,
        });
      })();

      // Durée minimale pour que chaque étape soit lisible
      await Promise.all([enregistrement, new Promise(r => setTimeout(r, DUREE_ETAPE * ETAPES_TRAITEMENT.length))]);
      setPaymentStep("success");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error("Erreur de paiement :", message);
      notifier.erreur(message);
    } finally {
      clearInterval(minuteur);
      setIsLoading(false);
    }
  };

  const date = eventDate ? new Date(eventDate) : null;
  const numeroValide = phoneNumber.replace(/\D/g, "").length >= 8;
  const etapeIndex = paymentStep === "method" ? 0 : paymentStep === "number" ? 1 : 2;

  if (!location.state) return null;

  // Billet récapitulatif (commande en cours ou billet émis)
  const billet = (emis: boolean) => (
    // Le masque des encoches coupe les ombres : l'ombre est portée par un parent
    <div className="drop-shadow-[0_24px_30px_rgb(14_11_20/0.25)]">
    <div
      className={clsx("relative ticket-notch overflow-hidden rounded-3xl bg-ink-950 text-white", emis && "animate-ticket-print")}
      style={emis ? { animationDelay: "300ms" } : undefined}
    >
      <div className="absolute -top-16 -right-16 size-48 rounded-full bg-flame-500/30 blur-3xl" />
      <div className="relative p-6 pb-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LogoMarque taille={26} />
            <span className="text-xs font-semibold tracking-[0.2em] text-ink-300 uppercase">{emis ? "Billet émis" : "Votre commande"}</span>
          </div>
          <Pastille ton="sombre">×{ticketCount}</Pastille>
        </div>
        <h2 className="mt-4 font-display text-2xl leading-tight font-bold">{eventTitle}</h2>
        <div className="mt-3 space-y-1.5 text-sm text-ink-300">
          {date && <p className="flex items-center gap-2 first-letter:uppercase"><CalendarDays size={15} className="text-flame-300" />{formaterDateLongue(date)} · {formaterHeure(date)}</p>}
          {eventLocation && <p className="flex items-center gap-2"><MapPin size={15} className="text-flame-300" />{eventLocation}</p>}
        </div>
      </div>
      <div className="mx-6 perforation text-white/20" />
      <div className="relative flex items-center justify-between p-6 pt-5">
        {emis ? (
          <>
            <div>
              <p className="text-xs text-ink-400">Statut</p>
              <p className="flex items-center gap-1.5 font-semibold text-emerald-400"><Check size={16} strokeWidth={3} />Valide</p>
            </div>
            <div className="flex size-14 items-center justify-center rounded-xl bg-white text-ink-950"><QrCode size={34} /></div>
          </>
        ) : (
          <>
            <p className="text-sm text-ink-300">Total à payer</p>
            <p className="font-display text-2xl font-bold text-gold-300">{formaterMontant(totalPrice)}</p>
          </>
        )}
      </div>
    </div>
    </div>
  );

  if (paymentStep === "success") {
    return (
      <div className="min-h-dvh bg-paper">
        <Confettis />
        <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="animate-fade-up text-center">
            <div className="relative mx-auto mb-5 size-16">
              <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emerald-400/50" />
              <div className="relative flex size-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/40">
                <Check size={32} strokeWidth={3} className="animate-pop" />
              </div>
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-950">C'est réservé !</h1>
            <p className="mt-2 text-ink-500">
              {ticketCount > 1 ? `Vos ${ticketCount} billets sont prêts` : "Votre billet est prêt"}. Présentez le QR code à l'entrée.
            </p>
          </div>

          <div className="mt-8">{billet(true)}</div>

          <div className="mt-auto space-y-3 pt-10">
            <Bouton taille="lg" pleineLargeur icone={<Ticket size={20} />} onClick={() => navigate("/tickets")}>
              Voir mes billets
            </Bouton>
            <Bouton taille="lg" variante="fantome" pleineLargeur icone={<Compass size={20} />} onClick={() => navigate("/discovery-event")}>
              Continuer à explorer
            </Bouton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Page navigation={false}>
      <EnTete titre="Paiement" retour={isLoading ? undefined : true} sousTitre="Paiement sécurisé par Mobile Money" />

      {/* Progression */}
      <ol className="mb-6 flex items-center gap-2 text-xs font-semibold">
        {["Opérateur", "Numéro", "Billet"].map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span className={clsx(
              "flex size-6 shrink-0 items-center justify-center rounded-full transition-all duration-500",
              i < etapeIndex ? "bg-emerald-500 text-white" : i === etapeIndex ? "bg-flame-500 text-white ring-4 ring-flame-100" : "bg-ink-100 text-ink-400"
            )}>
              {i < etapeIndex ? <Check size={14} strokeWidth={3} /> : i + 1}
            </span>
            <span className={i <= etapeIndex ? "text-ink-900" : "text-ink-400"}>{label}</span>
            {i < 2 && <span className={clsx("h-0.5 flex-1 rounded-full transition-colors duration-500", i < etapeIndex ? "bg-emerald-500" : "bg-ink-100")} />}
          </li>
        ))}
      </ol>

      <div className="animate-fade-up">{billet(false)}</div>

      {paymentStep === "method" && (
        <section key="method" className="mt-8 animate-fade-up">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink-950">Choisissez votre opérateur</h2>
            <Pastille ton="or">Paiement simulé</Pastille>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {OPERATEURS.map((op, i) => (
              <button
                key={op.id}
                onClick={() => setOperateur(op.id)}
                style={{ animationDelay: `${i * 60}ms` }}
                className={clsx(
                  "flex animate-fade-up flex-col items-start gap-3 rounded-2xl bg-white p-4 text-left ring-1 transition-all duration-300 ease-spring",
                  operateur === op.id ? "scale-[1.02] shadow-lg ring-2 ring-flame-500" : "ring-ink-100 hover:ring-ink-300"
                )}
                aria-pressed={operateur === op.id}
              >
                <div className="flex w-full items-center justify-between">
                  <span className={clsx("flex size-10 items-center justify-center rounded-xl font-display text-sm font-extrabold text-white", op.couleur)}>
                    {op.nom.charAt(0)}
                  </span>
                  <span className={clsx("flex size-5 items-center justify-center rounded-full transition-all", operateur === op.id ? "bg-flame-500 text-white" : "ring-2 ring-ink-200")}>
                    {operateur === op.id && <Check size={12} strokeWidth={3} />}
                  </span>
                </div>
                <span className="text-sm font-semibold text-ink-900">{op.nom}</span>
              </button>
            ))}
          </div>
          <Bouton taille="lg" pleineLargeur className="mt-6" disabled={!operateur} onClick={() => setPaymentStep("number")} iconeFin={<ArrowRight size={20} />}>
            Continuer
          </Bouton>
        </section>
      )}

      {paymentStep === "number" && (
        <section key="number" className="mt-8 animate-fade-up">
          <h2 className="font-display text-lg font-bold text-ink-950">Votre numéro {OPERATEURS.find(o => o.id === operateur)?.nom}</h2>
          <p className="mt-1 text-sm text-ink-500">Vous recevrez une demande de confirmation sur ce numéro.</p>
          <div className="group relative mt-4">
            <Smartphone size={20} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-400 group-focus-within:text-flame-500" />
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(formaterTelephone(e.target.value))}
              placeholder="07 00 00 00 00"
              disabled={isLoading}
              className="h-16 w-full rounded-2xl bg-white pl-12 font-display text-2xl font-semibold tracking-wider text-ink-950 ring-1 ring-ink-200 transition outline-none placeholder:text-ink-300 focus:ring-2 focus:ring-flame-500"
              aria-label="Numéro Mobile Money"
            />
          </div>

          {isLoading ? (
            <div className="mt-6 animate-fade-in rounded-2xl bg-white p-5 ring-1 ring-ink-100" role="status">
              {ETAPES_TRAITEMENT.map((etape, i) => (
                <div key={etape} className={clsx("flex items-center gap-3 py-2 transition-opacity duration-500", i > etapeTraitement && "opacity-40")}>
                  <span className={clsx(
                    "flex size-7 items-center justify-center rounded-full transition-colors duration-300",
                    i < etapeTraitement ? "bg-emerald-500 text-white" : i === etapeTraitement ? "bg-flame-50 text-flame-600" : "bg-ink-100"
                  )}>
                    {i < etapeTraitement ? <Check size={14} strokeWidth={3} className="animate-pop" /> : i === etapeTraitement ? <Spinner className="size-3.5" /> : null}
                  </span>
                  <span className="text-sm font-medium text-ink-800">{etape}</span>
                </div>
              ))}
            </div>
          ) : (
            <>
              <Bouton taille="lg" pleineLargeur className="mt-6" disabled={!numeroValide} onClick={handlePayment} icone={<Lock size={18} />}>
                Payer {formaterMontant(totalPrice)}
              </Bouton>
              <button onClick={() => setPaymentStep("method")} className="mt-3 w-full py-2 text-sm font-semibold text-ink-500 hover:text-ink-900">
                Changer d'opérateur
              </button>
            </>
          )}
        </section>
      )}
    </Page>
  );
};

export default PaymentProcess;
