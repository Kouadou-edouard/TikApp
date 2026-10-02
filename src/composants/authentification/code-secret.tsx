import React, { useCallback, useEffect, useState } from 'react';
import { Delete, Check, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import bcrypt from 'bcryptjs';
import { useAuth } from '../../contexte/auth';
import { FondNuit } from '../ui/EcranAuth';
import Logo from '../ui/Logo';
import { Spinner } from '../ui/Bouton';

const MAX_LENGTH = 4;
const TOUCHES = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

const SecretCodeScreen: React.FC = () => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [verification, setVerification] = useState(false);
  // Incrémenté à chaque échec pour rejouer l'animation de secousse
  const [echecs, setEchecs] = useState(0);
  const navigate = useNavigate();

  // La route est protégée : l'utilisateur est forcément connecté ici
  const { user, validerPin, deconnexion } = useAuth();
  const userUID = user?.uid;

  const verifyCode = useCallback(async (codeSaisi: string) => {
    setVerification(true);
    try {
      const userDoc = await getDoc(doc(db, "users", userUID as string));
      if (!userDoc.exists()) {
        setError("Utilisateur introuvable !");
        return;
      }

      const isMatch = await bcrypt.compare(codeSaisi, userDoc.data().pin);

      if (isMatch) {
        setIsSuccess(true);
        setTimeout(() => {
          validerPin();
          navigate('/welcome');
        }, 1200);
      } else {
        setError('Code incorrect, réessayez');
        setEchecs(n => n + 1);
        setCode('');
      }
    } catch (error) {
      console.error("Erreur lors de la vérification :", error);
      setError("Erreur lors de la vérification.");
      setCode('');
    } finally {
      setVerification(false);
    }
  }, [userUID, validerPin, navigate]);

  // Vérification automatique dès que les 4 chiffres sont saisis
  useEffect(() => {
    if (code.length === MAX_LENGTH) verifyCode(code);
  }, [code, verifyCode]);

  const handleNumberClick = useCallback((num: string) => {
    setCode(prev => (prev.length < MAX_LENGTH ? prev + num : prev));
    setError('');
  }, []);

  const handleDelete = useCallback(() => {
    setCode(prev => prev.slice(0, -1));
    setError('');
  }, []);

  // Saisie possible au clavier physique
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) handleNumberClick(e.key);
      if (e.key === 'Backspace') handleDelete();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [handleNumberClick, handleDelete]);

  const handleChangerDeCompte = async () => {
    await deconnexion();
    navigate('/');
  };

  const bloque = verification || isSuccess;

  return (
    <FondNuit className="min-h-dvh">
      <div className="mx-auto flex min-h-dvh max-w-sm flex-col items-center px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <Logo theme="clair" taille={34} />

        <div className="flex flex-1 flex-col items-center justify-center py-8">
          {isSuccess ? (
            <div className="flex animate-scale-in flex-col items-center text-center">
              <div className="relative mb-6">
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-emerald-400/50" />
                <div className="relative flex size-24 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xl shadow-emerald-500/40">
                  <Check size={48} strokeWidth={3} className="animate-pop" />
                </div>
              </div>
              <h1 className="font-display text-2xl font-bold text-white">Accès autorisé</h1>
              <p className="mt-1 text-ink-300">Bonne séance sur TikApp !</p>
            </div>
          ) : (
            <>
              <div className="mb-6 flex size-16 animate-fade-up items-center justify-center rounded-2xl bg-white/10 text-flame-300 ring-1 ring-white/15 backdrop-blur">
                <Lock size={28} />
              </div>
              <h1 className="animate-fade-up text-center font-display text-2xl font-bold text-white [animation-delay:80ms]">
                Entrez votre code secret
              </h1>
              <p className="mt-1.5 animate-fade-up text-center text-sm text-ink-300 [animation-delay:120ms]">
                Pour protéger vos billets et vos ventes
              </p>

              {/* Indicateurs de saisie */}
              <div key={echecs} className={clsx('mt-10 flex gap-5', echecs > 0 && 'animate-shake')}>
                {Array.from({ length: MAX_LENGTH }, (_, index) => (
                  <div
                    key={index}
                    className={clsx(
                      'size-4 rounded-full transition-all duration-300',
                      code.length > index
                        ? 'animate-pop bg-flame-500 shadow-[0_0_16px] shadow-flame-500/70'
                        : error ? 'bg-rose-500/40 ring-2 ring-rose-400/60' : 'bg-white/15 ring-2 ring-white/20'
                    )}
                  />
                ))}
              </div>

              <p className={clsx('mt-5 h-5 text-sm font-medium transition-opacity', error ? 'text-rose-300 opacity-100' : 'opacity-0')} role="alert">
                {error || ' '}
              </p>

              {/* Pavé numérique */}
              <div className="mt-6 grid grid-cols-3 gap-4">
                {[...TOUCHES, null, '0', 'effacer'].map((touche, i) => {
                  if (touche === null) {
                    return (
                      <div key={i} className="flex items-center justify-center">
                        {verification && <Spinner className="size-6 text-flame-400" />}
                      </div>
                    );
                  }
                  if (touche === 'effacer') {
                    return (
                      <button
                        key={i}
                        onClick={handleDelete}
                        disabled={bloque || code.length === 0}
                        className="flex size-[4.5rem] items-center justify-center rounded-full text-ink-300 transition hover:text-white active:scale-90 disabled:opacity-30"
                        aria-label="Effacer"
                      >
                        <Delete size={26} />
                      </button>
                    );
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => handleNumberClick(touche)}
                      disabled={bloque}
                      className="flex size-[4.5rem] items-center justify-center rounded-full bg-white/[0.07] font-display text-2xl font-semibold text-white ring-1 ring-white/10 backdrop-blur transition-all duration-200 hover:bg-white/15 active:scale-90 active:bg-flame-500 disabled:opacity-50"
                    >
                      {touche}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {!isSuccess && (
          <button onClick={handleChangerDeCompte} className="text-sm font-medium text-ink-400 transition hover:text-white">
            Ce n'est pas vous ? <span className="font-semibold text-flame-300">Changer de compte</span>
          </button>
        )}
      </div>
    </FondNuit>
  );
};

export default SecretCodeScreen;
