import { createContext, useContext } from 'react';

export type TypeNotification = 'succes' | 'erreur' | 'info';

export interface Notifier {
  succes: (message: string) => void;
  erreur: (message: string) => void;
  info: (message: string) => void;
}

export const NotificationsContext = createContext<Notifier | null>(null);

// Affiche un message éphémère en haut de l'écran (remplace les alert())
export const useNotification = (): Notifier => {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error('useNotification doit être utilisé dans un NotificationsProvider');
  return context;
};
