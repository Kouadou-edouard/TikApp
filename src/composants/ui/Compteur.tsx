import { useEffect, useRef, useState } from 'react';

interface CompteurProps {
  valeur: number;
  format?: (n: number) => string;
  duree?: number;
}

// Nombre qui défile jusqu'à sa valeur (effet compteur)
const Compteur = ({ valeur, format = n => n.toLocaleString('fr-FR'), duree = 900 }: CompteurProps) => {
  const [affiche, setAffiche] = useState(0);
  const depart = useRef(0);

  useEffect(() => {
    const de = depart.current;
    const debut = performance.now();
    let frame = 0;
    const animer = (maintenant: number) => {
      const t = Math.min(1, (maintenant - debut) / duree);
      const ease = 1 - Math.pow(1 - t, 4);
      const courant = Math.round(de + (valeur - de) * ease);
      setAffiche(courant);
      depart.current = courant;
      if (t < 1) frame = requestAnimationFrame(animer);
    };
    frame = requestAnimationFrame(animer);
    return () => cancelAnimationFrame(frame);
  }, [valeur, duree]);

  return <span className="tabular-nums">{format(affiche)}</span>;
};

export default Compteur;
