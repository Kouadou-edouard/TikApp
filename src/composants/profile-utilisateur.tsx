import React, { useState, useEffect } from "react";
import { ShieldCheck, HelpCircle, Mail, LogOut, Ticket, ChevronRight, ShoppingBag, Store, KeyRound, Lock, ChevronDown, LucideIcon } from "lucide-react";
import clsx from "clsx";
import { db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useNavigate } from 'react-router-dom';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import bcrypt from "bcryptjs";
import { ACCUEIL_PAR_MODE, Mode, useAuth } from "../contexte/auth";
import Page, { EnTete } from "./ui/Page";
import Modale from "./ui/Modale";
import Bouton, { Spinner } from "./ui/Bouton";
import Champ from "./ui/Champ";
import { useNotification } from "./ui/notifications";

type Fenetre = "securite" | "aide" | "deconnexion" | null;

const FAQ = [
  { q: "Comment passer du mode client au mode marchand ?", r: "Utilisez l'interrupteur en haut de votre profil. Votre compte reste le même dans les deux modes." },
  { q: "Où trouver mes billets ?", r: "Dans l'onglet « Billets » : chaque billet possède un QR code à présenter à l'entrée." },
  { q: "Comment valider les billets de mon événement ?", r: "En mode marchand, ouvrez le scanner depuis la barre de navigation et visez le QR code du billet." },
  { q: "Puis-je acheter un billet pour mon propre événement ?", r: "Non, l'achat est réservé aux autres utilisateurs." },
  { q: "Le paiement est-il réel ?", r: "Non, le paiement Mobile Money est simulé : aucune somme n'est débitée." },
];

const LigneMenu = ({ icone: Icone, titre, sousTitre, onClick, danger }: { icone: LucideIcon; titre: string; sousTitre?: string; onClick: () => void; danger?: boolean }) => (
  <button onClick={onClick} className="group flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-ink-50 active:bg-ink-100">
    <span className={clsx("flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 ease-spring group-hover:scale-110", danger ? "bg-rose-50 text-rose-600" : "bg-flame-50 text-flame-600")}>
      <Icone size={20} />
    </span>
    <span className="min-w-0 flex-1">
      <span className={clsx("block font-semibold", danger ? "text-rose-600" : "text-ink-900")}>{titre}</span>
      {sousTitre && <span className="block truncate text-sm text-ink-500">{sousTitre}</span>}
    </span>
    {!danger && <ChevronRight size={18} className="text-ink-300 transition-transform group-hover:translate-x-0.5" />}
  </button>
);

const ProfilePreview: React.FC = () => {
  const [fenetre, setFenetre] = useState<Fenetre>(null);
  const [ongletSecurite, setOngletSecurite] = useState<"password" | "secret">("password");
  const [userInfo, setUserInfo] = useState<{ firstName: string; lastName: string; email: string } | null>(null);
  const navigate = useNavigate();
  const notifier = useNotification();
  const { user, mode, changerMode, deconnexion } = useAuth();
  const [changementEnCours, setChangementEnCours] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      if (!user) return;
      const userSnap = await getDoc(doc(db, "users", user.uid));
      if (userSnap.exists()) {
        const userData = userSnap.data();
        setUserInfo({
          firstName: userData.firstname || "",
          lastName: userData.lastname || "",
          email: userData.email || user.email,
        });
      }
    };
    fetchUser();
  }, [user]);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [secretCodeForm, setSecretCodeForm] = useState({
    currentSecretCode: "",
    newSecretCode: "",
    confirmSecretCode: "",
  });

  const [formErrors, setFormErrors] = useState({
    password: "",
    secretCode: "",
  });
  const [enregistrement, setEnregistrement] = useState<"password" | "secret" | null>(null);

  // Permutation directe client <-> marchand
  const handleModeSwitch = async (nouveauMode: Mode) => {
    if (nouveauMode === mode || changementEnCours) return;
    setChangementEnCours(true);
    try {
      await changerMode(nouveauMode);
      notifier.succes(`Vous êtes maintenant en mode ${nouveauMode === "merchant" ? "marchand" : "client"}`);
      // Laisse le temps au curseur de glisser avant de changer d'écran
      setTimeout(() => navigate(ACCUEIL_PAR_MODE[nouveauMode]), 350);
    } catch (error) {
      console.error("Erreur lors du changement de mode :", error);
      notifier.erreur("Impossible de changer de mode, réessayez.");
      setChangementEnCours(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, formType: "password" | "secret") => {
    const { name } = e.target;
    const value = formType === "secret" ? e.target.value.replace(/\D/g, "").slice(0, 4) : e.target.value;
    if (formType === "password") {
      setPasswordForm((prev) => ({ ...prev, [name]: value }));
    } else {
      setSecretCodeForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = (formType: "password" | "secret") => {
    const errors = { password: "", secretCode: "" };

    if (formType === "password") {
      if (!passwordForm.currentPassword) {
        errors.password = "Saisissez votre mot de passe actuel";
      } else if (passwordForm.newPassword.length < 6) {
        errors.password = "Le mot de passe doit contenir au moins 6 caractères";
      } else if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        errors.password = "Les mots de passe ne correspondent pas";
      }
    } else {
      if (!/^\d{4}$/.test(secretCodeForm.currentSecretCode)) {
        errors.secretCode = "Saisissez votre code secret actuel (4 chiffres)";
      } else if (!/^\d{4}$/.test(secretCodeForm.newSecretCode)) {
        errors.secretCode = "Le code secret doit contenir 4 chiffres";
      } else if (secretCodeForm.newSecretCode !== secretCodeForm.confirmSecretCode) {
        errors.secretCode = "Les codes secrets ne correspondent pas";
      }
    }

    setFormErrors(errors);
    return Object.values(errors).every((error) => error === "");
  };

  const handleSubmit = async (e: React.FormEvent, formType: "password" | "secret") => {
    e.preventDefault();
    if (!user || !validateForm(formType)) return;
    setEnregistrement(formType);

    try {
      if (formType === "password") {
        // Firebase exige une connexion récente : on revérifie le mot de passe actuel
        const credential = EmailAuthProvider.credential(user.email ?? "", passwordForm.currentPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, passwordForm.newPassword);
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        notifier.succes("Mot de passe modifié");
      } else {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        const codeCorrect = await bcrypt.compare(secretCodeForm.currentSecretCode, userSnap.data()?.pin ?? "");
        if (!codeCorrect) {
          setFormErrors({ password: "", secretCode: "Code secret actuel incorrect" });
          return;
        }
        await updateDoc(userRef, { pin: await bcrypt.hash(secretCodeForm.newSecretCode, 10) });
        setSecretCodeForm({ currentSecretCode: "", newSecretCode: "", confirmSecretCode: "" });
        notifier.succes("Code secret modifié");
      }
      setFenetre(null);
    } catch (error) {
      console.error("Erreur lors de la modification :", error);
      const motDePasseIncorrect = error instanceof FirebaseError
        && ["auth/invalid-credential", "auth/wrong-password"].includes(error.code);
      const message = motDePasseIncorrect
        ? "Mot de passe actuel incorrect"
        : "Une erreur est survenue, réessayez.";
      setFormErrors(formType === "password"
        ? { password: message, secretCode: "" }
        : { password: "", secretCode: "Une erreur est survenue, réessayez." });
    } finally {
      setEnregistrement(null);
    }
  };

  const handleSignOut = async () => {
    try {
      await deconnexion();
      navigate('/');
    } catch (error) {
      console.error("Erreur de déconnexion:", error);
    }
  };

  const initiales = userInfo ? `${userInfo.firstName.charAt(0)}${userInfo.lastName.charAt(0)}`.toUpperCase() : "";
  const estMarchand = mode === "merchant";

  return (
    <Page>
      <EnTete titre="Profil" />

      {/* Carte d'identité */}
      <section className="relative animate-fade-up overflow-hidden rounded-[2rem] bg-ink-950 p-6 text-white">
        <div className="absolute -top-20 -right-16 size-56 animate-glow rounded-full bg-flame-500/30 blur-3xl" />
        <div className="absolute inset-0 grain opacity-40" />
        <div className="relative flex items-center gap-4">
          {userInfo ? (
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-flame-400 to-flame-700 font-display text-2xl font-extrabold shadow-glow">
              {initiales || "?"}
            </div>
          ) : (
            <div className="size-16 shrink-0 animate-pulse rounded-2xl bg-white/10" />
          )}
          <div className="min-w-0">
            {userInfo ? (
              <>
                <h2 className="truncate font-display text-xl font-bold">{`${userInfo.firstName} ${userInfo.lastName}`.trim() || "Utilisateur"}</h2>
                <p className="flex items-center gap-1.5 truncate text-sm text-ink-300"><Mail size={14} />{userInfo.email}</p>
              </>
            ) : (
              <>
                <div className="h-6 w-40 animate-pulse rounded-lg bg-white/10" />
                <div className="mt-2 h-4 w-52 animate-pulse rounded-lg bg-white/10" />
              </>
            )}
          </div>
        </div>

        {/* Interrupteur de mode */}
        <div className="relative mt-6">
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-ink-400 uppercase">Mode actif</p>
          <div className="relative grid grid-cols-2 rounded-2xl bg-white/10 p-1 ring-1 ring-white/10" role="radiogroup" aria-label="Mode d'utilisation">
            <span className={clsx(
              "absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-lg transition-transform duration-500 ease-spring",
              estMarchand && "translate-x-full"
            )} />
            {([["client", "Client", ShoppingBag], ["merchant", "Marchand", Store]] as const).map(([id, label, Icone]) => (
              <button
                key={id}
                role="radio"
                aria-checked={mode === id}
                onClick={() => handleModeSwitch(id)}
                disabled={changementEnCours}
                className={clsx(
                  "relative z-10 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition-colors duration-300",
                  mode === id ? "text-ink-950" : "text-ink-300 hover:text-white"
                )}
              >
                {changementEnCours && mode !== id ? <Spinner /> : <Icone size={18} className={mode === id ? "text-flame-500" : ""} />}
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Menu */}
      <section className="mt-6 animate-fade-up divide-y divide-ink-100 overflow-hidden rounded-3xl bg-white ring-1 ring-ink-100 [animation-delay:100ms]">
        <LigneMenu icone={Ticket} titre="Mes billets" sousTitre="QR codes et historique" onClick={() => navigate('/tickets')} />
        <LigneMenu icone={ShieldCheck} titre="Sécurité" sousTitre="Mot de passe et code secret" onClick={() => setFenetre("securite")} />
        <LigneMenu icone={HelpCircle} titre="Aide" sousTitre="Questions fréquentes" onClick={() => setFenetre("aide")} />
      </section>

      <section className="mt-6 animate-fade-up overflow-hidden rounded-3xl bg-white ring-1 ring-ink-100 [animation-delay:160ms]">
        <LigneMenu icone={LogOut} titre="Se déconnecter" onClick={() => setFenetre("deconnexion")} danger />
      </section>

      <p className="mt-8 text-center text-xs text-ink-400">TikApp · Billetterie électronique tout-en-un</p>

      {/* Sécurité */}
      <Modale ouverte={fenetre === "securite"} onFermer={() => setFenetre(null)} titre="Sécurité">
        <div className="relative mb-5 grid grid-cols-2 rounded-2xl bg-ink-100 p-1">
          <span className={clsx("absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-sm transition-transform duration-500 ease-spring", ongletSecurite === "secret" && "translate-x-full")} />
          {([["password", "Mot de passe"], ["secret", "Code secret"]] as const).map(([id, label]) => (
            <button key={id} onClick={() => setOngletSecurite(id)} className={clsx("relative z-10 py-2.5 text-sm font-semibold transition-colors", ongletSecurite === id ? "text-ink-950" : "text-ink-500")}>
              {label}
            </button>
          ))}
        </div>

        {ongletSecurite === "password" ? (
          <form key="password" onSubmit={(e) => handleSubmit(e, "password")} className="animate-fade-in space-y-4 pb-2">
            <Champ type="password" icone={Lock} name="currentPassword" label="Mot de passe actuel" autoComplete="current-password"
              value={passwordForm.currentPassword} onChange={(e) => handleInputChange(e, "password")} />
            <Champ type="password" icone={KeyRound} name="newPassword" label="Nouveau mot de passe" placeholder="6 caractères minimum" autoComplete="new-password"
              value={passwordForm.newPassword} onChange={(e) => handleInputChange(e, "password")} />
            <Champ type="password" icone={KeyRound} name="confirmPassword" label="Confirmer le nouveau mot de passe" autoComplete="new-password"
              value={passwordForm.confirmPassword} onChange={(e) => handleInputChange(e, "password")} erreur={formErrors.password} />
            <Bouton type="submit" pleineLargeur taille="lg" chargement={enregistrement === "password"}>Changer le mot de passe</Bouton>
          </form>
        ) : (
          <form key="secret" onSubmit={(e) => handleSubmit(e, "secret")} className="animate-fade-in space-y-4 pb-2">
            {([["currentSecretCode", "Code secret actuel"], ["newSecretCode", "Nouveau code (4 chiffres)"], ["confirmSecretCode", "Confirmer le nouveau code"]] as const).map(([name, label], i) => (
              <Champ key={name} type="password" inputMode="numeric" maxLength={4} icone={ShieldCheck} name={name} label={label} placeholder="••••"
                value={secretCodeForm[name]} onChange={(e) => handleInputChange(e, "secret")} erreur={i === 2 ? formErrors.secretCode : undefined}
                className="[&_input]:tracking-[0.5em]" />
            ))}
            <Bouton type="submit" pleineLargeur taille="lg" chargement={enregistrement === "secret"}>Changer le code secret</Bouton>
          </form>
        )}
      </Modale>

      {/* Aide */}
      <Modale ouverte={fenetre === "aide"} onFermer={() => setFenetre(null)} titre="Questions fréquentes">
        <div className="space-y-2 pb-2">
          {FAQ.map(({ q, r }) => (
            <details key={q} className="group rounded-2xl bg-ink-50 ring-1 ring-ink-100 open:bg-white open:shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold text-ink-900 [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown size={18} className="shrink-0 text-ink-400 transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <p className="-mt-1 px-4 pb-4 text-sm leading-relaxed text-ink-600">{r}</p>
            </details>
          ))}
        </div>
      </Modale>

      {/* Déconnexion */}
      <Modale
        ouverte={fenetre === "deconnexion"}
        onFermer={() => setFenetre(null)}
        titre="Se déconnecter ?"
        pied={
          <>
            <Bouton variante="secondaire" pleineLargeur onClick={() => setFenetre(null)}>Annuler</Bouton>
            <Bouton variante="danger" pleineLargeur onClick={handleSignOut} icone={<LogOut size={18} />}>Se déconnecter</Bouton>
          </>
        }
      >
        <p className="pb-2 text-ink-600">Vous devrez saisir à nouveau votre mot de passe et votre code secret pour revenir.</p>
      </Modale>
    </Page>
  );
};

export default ProfilePreview;
