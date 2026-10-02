export const formaterPrix = (montant: number): string =>
  montant > 0 ? `${montant.toLocaleString('fr-FR')} FCFA` : 'Gratuit';

export const formaterMontant = (montant: number): string => `${montant.toLocaleString('fr-FR')} FCFA`;

export const formaterDateLongue = (date: Date): string =>
  date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const formaterHeure = (date: Date): string =>
  date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

// Jour et mois abrégé, pour les pastilles de date : { jour: "14", mois: "MARS" }
export const jourEtMois = (date: Date) => ({
  jour: date.toLocaleDateString('fr-FR', { day: '2-digit' }),
  mois: date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '').toUpperCase(),
});

// Valeur pour un champ <input type="datetime-local"> (heure locale, sans décalage UTC)
export const versDateHeureLocale = (date: Date): string => {
  const decalage = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - decalage).toISOString().slice(0, 16);
};
