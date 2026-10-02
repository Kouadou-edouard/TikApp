import clsx from 'clsx';

// Classes partagées par les champs texte, zones de texte et listes déroulantes
export const classeChamp = clsx(
  'w-full rounded-xl bg-white px-4 text-[15px] text-ink-900 ring-1 ring-ink-200 outline-none transition',
  'placeholder:text-ink-400 hover:ring-ink-300 focus:ring-2 focus:ring-flame-500'
);
