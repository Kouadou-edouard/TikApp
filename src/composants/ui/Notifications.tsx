import { ReactNode, useCallback, useMemo, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import clsx from 'clsx';
import { NotificationsContext, Notifier, TypeNotification } from './notifications';

interface Notification {
  id: number;
  type: TypeNotification;
  message: string;
}

const ICONES = {
  succes: <CheckCircle2 size={20} className="text-emerald-400" />,
  erreur: <XCircle size={20} className="text-rose-400" />,
  info: <Info size={20} className="text-gold-400" />,
};

let compteur = 0;

export const NotificationsProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fermer = useCallback((id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const ajouter = useCallback((type: TypeNotification, message: string) => {
    const id = ++compteur;
    setNotifications(prev => [...prev.slice(-2), { id, type, message }]);
    setTimeout(() => fermer(id), 4000);
  }, [fermer]);

  const notifier = useMemo<Notifier>(() => ({
    succes: message => ajouter('succes', message),
    erreur: message => ajouter('erreur', message),
    info: message => ajouter('info', message),
  }), [ajouter]);

  return (
    <NotificationsContext.Provider value={notifier}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2 px-4 pt-[max(1rem,env(safe-area-inset-top))]"
        aria-live="polite"
      >
        {notifications.map(n => (
          <div
            key={n.id}
            role={n.type === 'erreur' ? 'alert' : 'status'}
            className={clsx(
              'pointer-events-auto flex w-full max-w-sm animate-scale-in items-center gap-3 rounded-2xl bg-ink-950/95 px-4 py-3',
              'text-sm font-medium text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-xl'
            )}
          >
            {ICONES[n.type]}
            <p className="flex-1">{n.message}</p>
            <button
              onClick={() => fermer(n.id)}
              className="rounded-lg p-1 text-ink-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Fermer"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </NotificationsContext.Provider>
  );
};
