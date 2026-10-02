import { useCallback, useEffect, useState, ReactNode } from 'react';
import { AuthContext, Mode } from './auth';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

// Le PIN est redemandé à chaque nouvelle session du navigateur (onglet / lancement de la PWA)
const clePin = (uid: string) => `pin_verifie_${uid}`;

const lirePinVerifie = (uid: string): boolean => {
  try {
    return sessionStorage.getItem(clePin(uid)) === '1';
  } catch {
    return false;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [pinVerifie, setPinVerifie] = useState(false);
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      setUser(firebaseUser);
      setPinVerifie(firebaseUser ? lirePinVerifie(firebaseUser.uid) : false);
      setMode(null);

      if (firebaseUser) {
        try {
          const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
          const modeEnregistre = userSnap.data()?.currentMode;
          if (modeEnregistre === 'client' || modeEnregistre === 'merchant') {
            setMode(modeEnregistre);
          }
        } catch (error) {
          console.error('Erreur lors de la lecture du mode :', error);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const validerPin = useCallback(() => {
    if (!user) return;
    try {
      sessionStorage.setItem(clePin(user.uid), '1');
    } catch {
      // stockage indisponible : le PIN reste validé pour cette page seulement
    }
    setPinVerifie(true);
  }, [user]);

  const changerMode = useCallback(async (nouveauMode: Mode) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid), { currentMode: nouveauMode });
    setMode(nouveauMode);
  }, [user]);

  const deconnexion = useCallback(async () => {
    if (user) {
      try {
        sessionStorage.removeItem(clePin(user.uid));
      } catch {
        // rien à nettoyer
      }
    }
    await signOut(auth);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, pinVerifie, mode, validerPin, changerMode, deconnexion }}>
      {children}
    </AuthContext.Provider>
  );
};
