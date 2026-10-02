import { InputHTMLAttributes, ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';
import { classeChamp } from './styles';

export const Etiquette = ({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-ink-700">
    {children}
  </label>
);

interface ChampProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icone?: LucideIcon;
  erreur?: string;
  // Élément placé à droite du champ (ex. : bouton afficher le mot de passe)
  droite?: ReactNode;
}

const Champ = ({ label, icone: Icone, erreur, droite, id, name, className, ...props }: ChampProps) => {
  const champId = id ?? name;
  return (
    <div className={className}>
      {label && <Etiquette htmlFor={champId}>{label}</Etiquette>}
      <div className="group relative">
        {Icone && (
          <Icone
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-400 transition-colors group-focus-within:text-flame-500"
          />
        )}
        <input
          id={champId}
          name={name}
          className={clsx(classeChamp, 'h-12', Icone && 'pl-11', droite && 'pr-12', erreur && 'ring-rose-400')}
          aria-invalid={!!erreur}
          {...props}
        />
        {droite && <div className="absolute top-1/2 right-2 -translate-y-1/2">{droite}</div>}
      </div>
      {erreur && <p className="mt-1.5 text-sm text-rose-600">{erreur}</p>}
    </div>
  );
};

export default Champ;
