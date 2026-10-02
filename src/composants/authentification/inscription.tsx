import React, { useState } from 'react';
import { Eye, EyeOff, User, Lock, Calendar, Mail, ShieldCheck, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import bcrypt from "bcryptjs";
import clsx from 'clsx';
import { FirebaseError } from 'firebase/app';

// Import Firebase
import { auth, db } from "../../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import EcranAuth from '../ui/EcranAuth';
import Champ from '../ui/Champ';
import Bouton from '../ui/Bouton';
import { useNotification } from '../ui/notifications';

// Force du mot de passe sur 4 : longueur, majuscule, chiffre, caractère spécial
const forceMotDePasse = (mdp: string) => {
  if (!mdp) return 0;
  let score = mdp.length >= 8 ? 1 : 0;
  if (/[A-Z]/.test(mdp)) score++;
  if (/\d/.test(mdp)) score++;
  if (/[^A-Za-z0-9]/.test(mdp)) score++;
  return Math.max(1, score);
};

const LIBELLES_FORCE = ['', 'Faible', 'Moyen', 'Bon', 'Excellent'];
const COULEURS_FORCE = ['', 'bg-rose-500', 'bg-gold-500', 'bg-emerald-400', 'bg-emerald-600'];

const SignupScreen = () => {
  const navigate = useNavigate();
  const notifier = useNotification();
  const [etape, setEtape] = useState<1 | 2>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [erreur, setErreur] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    birthDate: '',
    password: '',
    confirmPassword: '',
    pin: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const majChamp = (champ: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const valeur = champ === 'pin' ? e.target.value.replace(/\D/g, '').slice(0, 4) : e.target.value;
    setFormData(prev => ({ ...prev, [champ]: valeur }));
    setErreur('');
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (etape === 1) {
      setEtape(2);
      return;
    }

    if (formData.password.length < 6) {
      setErreur("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }

    if (formData.pin.length !== 4) {
      setErreur("Le code PIN doit contenir exactement 4 chiffres.");
      return;
    }

    setIsLoading(true);
    try {
      // Hacher le code PIN avant de le stocker
      const hashedPin = await bcrypt.hash(formData.pin, 10);

      // Création de l'utilisateur avec Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // Stockage des infos utilisateur dans Firestore
      await setDoc(doc(db, "users", user.uid), {
        user_id: user.uid,
        email: formData.email,
        firstname: formData.firstName,
        lastname: formData.lastName,
        birthdate: formData.birthDate,
        type: "buyer",  // Par défaut, acheteur
        pin : hashedPin,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      });

      notifier.succes("Bienvenue sur TikApp ! Votre compte est créé.");
      navigate('/');
    } catch (error) {
      console.error("Erreur lors de l'inscription :", error);
      if (error instanceof FirebaseError && error.code === 'auth/email-already-in-use') {
        setEtape(1);
        setErreur("Cette adresse e-mail est déjà utilisée.");
      } else {
        setErreur("Une erreur est survenue, réessayez.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const force = forceMotDePasse(formData.password);

  return (
    <EcranAuth titre="Créer un compte" sousTitre="Un seul compte pour acheter, vendre et contrôler vos billets." retour>
      {/* Progression */}
      <div className="mb-7 flex items-center gap-3">
        {[1, 2].map(n => (
          <div key={n} className="flex flex-1 flex-col gap-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-ink-100">
              <div className={clsx('h-full rounded-full bg-flame-500 transition-all duration-500 ease-spring', etape >= n ? 'w-full' : 'w-0')} />
            </div>
            <span className={clsx('text-xs font-semibold', etape >= n ? 'text-ink-900' : 'text-ink-400')}>
              {n === 1 ? '1. Identité' : '2. Sécurité'}
            </span>
          </div>
        ))}
      </div>

      {erreur && (
        <div key={erreur} className="mb-5 flex animate-shake items-center gap-2.5 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200" role="alert">
          <AlertCircle size={18} className="shrink-0" />
          {erreur}
        </div>
      )}

      <form onSubmit={handleSignup}>
        {etape === 1 ? (
          <div key="etape-1" className="animate-fade-up space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Champ label="Prénom" icone={User} name="firstName" value={formData.firstName} onChange={majChamp('firstName')} placeholder="Awa" autoComplete="given-name" required />
              <Champ label="Nom" icone={User} name="lastName" value={formData.lastName} onChange={majChamp('lastName')} placeholder="Koné" autoComplete="family-name" required />
            </div>
            <Champ label="Adresse e-mail" icone={Mail} type="email" name="email" value={formData.email} onChange={majChamp('email')} placeholder="vous@exemple.com" autoComplete="email" required />
            <Champ label="Date de naissance" icone={Calendar} type="date" name="birthDate" value={formData.birthDate} onChange={majChamp('birthDate')} required />

            <Bouton type="submit" taille="lg" pleineLargeur iconeFin={<ArrowRight size={20} />}>
              Continuer
            </Bouton>
          </div>
        ) : (
          <div key="etape-2" className="animate-fade-up space-y-5">
            <div>
              <Champ
                label="Mot de passe"
                icone={Lock}
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={majChamp('password')}
                placeholder="6 caractères minimum"
                autoComplete="new-password"
                required
                droite={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />
              {formData.password && (
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="flex flex-1 gap-1.5">
                    {[1, 2, 3, 4].map(n => (
                      <div key={n} className={clsx('h-1.5 flex-1 rounded-full transition-colors duration-300', n <= force ? COULEURS_FORCE[force] : 'bg-ink-100')} />
                    ))}
                  </div>
                  <span className="w-16 text-right text-xs font-semibold text-ink-500">{LIBELLES_FORCE[force]}</span>
                </div>
              )}
            </div>

            <Champ label="Confirmer le mot de passe" icone={Lock} type="password" name="confirmPassword" value={formData.confirmPassword} onChange={majChamp('confirmPassword')} placeholder="••••••••" autoComplete="new-password" required />

            <div className="rounded-2xl bg-ink-950 p-4 text-white">
              <div className="mb-3 flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-flame-500/20 text-flame-300">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="font-semibold">Code secret à 4 chiffres</p>
                  <p className="text-sm text-ink-300">Il vous sera demandé à chaque ouverture de l'application.</p>
                </div>
              </div>
              <input
                type="password"
                inputMode="numeric"
                name="pin"
                value={formData.pin}
                onChange={majChamp('pin')}
                placeholder="••••"
                maxLength={4}
                required
                aria-label="Code secret à 4 chiffres"
                className="h-14 w-full rounded-xl bg-white/10 text-center font-display text-2xl tracking-[0.8em] text-white ring-1 ring-white/15 outline-none placeholder:text-ink-500 focus:ring-2 focus:ring-flame-400"
              />
            </div>

            <div className="flex gap-3">
              <Bouton variante="secondaire" taille="lg" onClick={() => setEtape(1)} icone={<ArrowLeft size={20} />} aria-label="Étape précédente" />
              <Bouton type="submit" taille="lg" pleineLargeur chargement={isLoading}>
                {isLoading ? 'Création du compte...' : 'Créer mon compte'}
              </Bouton>
            </div>
          </div>
        )}
      </form>

      <p className="mt-8 text-center text-sm text-ink-500">
        Déjà inscrit ?{' '}
        <button type="button" onClick={() => navigate('/')} className="font-semibold text-ink-950 underline decoration-flame-400 decoration-2 underline-offset-4 transition hover:text-flame-600">
          Se connecter
        </button>
      </p>
    </EcranAuth>
  );
};

export default SignupScreen;
