import { DocumentData } from 'firebase/firestore';

/*
 * Convention des champs d'un événement (collection "events") :
 *  - tickets          : capacité totale fixée par le marchand
 *  - availableTickets : places restantes, décrémentées à chaque achat
 */

// Places restantes d'un événement (les anciens événements n'ont que "tickets")
export const getPlacesDisponibles = (event: DocumentData): number => {
  if (Number.isFinite(event.availableTickets)) return event.availableTickets;
  if (Number.isFinite(event.tickets)) return event.tickets;
  return 0;
};

// Places restantes après un changement de capacité par le marchand
export const ajusterPlacesDisponibles = (event: DocumentData, nouvelleCapacite: number): number => {
  const ancienneCapacite = Number.isFinite(event.tickets) ? event.tickets : nouvelleCapacite;
  return Math.max(0, getPlacesDisponibles(event) + nouvelleCapacite - ancienneCapacite);
};

// Le QR code d'un billet encode son ticket_id, c'est ce que le scanner lit
export const getQrCodeUrl = (ticketId: string): string =>
  `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(ticketId)}`;
