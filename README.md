# TikApp

Application web progressive (PWA) de **billetterie électronique**, réalisée dans le cadre d'un mémoire de licence.

La particularité de TikApp est d'être **tout-en-un** : un même compte peut être **client** (acheter des billets) et **marchand** (organiser des événements, vendre et contrôler des billets). L'utilisateur permute de rôle en un clic, sans changer de compte. Les données de chaque utilisateur restent strictement privées.

## Fonctionnalités

### Authentification
- Inscription et connexion par e-mail et mot de passe (Firebase Authentication)
- Second facteur local : **code secret à 4 chiffres**, haché avec bcrypt, redemandé à chaque nouvelle session
- Choix du mode (client ou marchand) après connexion ; le dernier mode utilisé est mémorisé

### Mode client
- Découverte des événements, avec recherche
- Détail d'un événement et choix du nombre de billets (5 maximum, dans la limite des places restantes)
- Paiement Mobile Money **simulé** (aucune transaction réelle)
- Liste de ses billets, avec QR code et statut : valide, utilisé ou expiré

### Mode marchand
- Tableau de bord : recettes, ventes et billets vendus sur 7, 30 ou 90 jours, taux de remplissage, dernières transactions
- Création, modification et suppression de ses événements
- Scanner de QR codes pour valider les billets à l'entrée, avec historique des scans

### Profil (commun aux deux modes)
- Permutation client ⇄ marchand
- Changement du mot de passe et du code secret
- Questions fréquentes

## Règles métier
- Un utilisateur **ne peut pas acheter de billets pour son propre événement**.
- Un billet ne peut être validé que **par le marchand de l'événement**, et une seule fois.
- Un billet non utilisé est considéré comme **expiré** à partir du lendemain de l'événement.
- Les étiquettes « public » et « privé » d'un événement sont descriptives : elles n'en changent pas la visibilité.

## Technologies

| Domaine | Outils |
|---|---|
| Interface | React 19, TypeScript, React Router 7 |
| Design | Tailwind CSS 4.3 (configuration dans `src/index.css`), icônes Lucide, polices Bricolage Grotesque et Plus Jakarta Sans |
| Graphiques | Recharts |
| Backend | Firebase Authentication, Cloud Firestore |
| QR codes | `@yudiel/react-qr-scanner` (lecture, caméra avant ou arrière), api.qrserver.com (génération de l'image) |
| Outillage | Vite 6, `vite-plugin-pwa`, ESLint |

## Architecture

```
src/
├── App.tsx                     # Routes de l'application
├── firebase.tsx                # Initialisation de Firebase
├── contexte/
│   ├── AuthContext.tsx         # Fournisseur de session : utilisateur, code secret validé, mode actif
│   └── auth.ts                 # Hook useAuth, types et constantes partagés
├── composants/
│   ├── routes-protegees.tsx    # Garde des routes (connexion, code secret, mode)
│   ├── ui/                     # Charte : logo, boutons, champs, modale, notifications, navigation
│   ├── authentification/      # Connexion, inscription, code secret, choix du mode
│   ├── mode client/           # Découverte, détail, paiement, mes billets
│   ├── mode marchand/         # Tableau de bord, événements, création, scanner
│   └── profile-utilisateur.tsx
└── utils/
    ├── billets.ts              # Places disponibles, contenu des QR codes
    └── format.ts               # Formatage des prix (FCFA) et des dates
```

## Charte graphique

L'identité de TikApp s'inspire de l'univers du billet et du spectacle. Elle est définie dans `src/index.css` (bloc `@theme`).

| Élément | Choix |
|---|---|
| Logo | Un billet perforé frappé d'un « T » (`src/composants/ui/Logo.tsx`) |
| `ink` | La nuit d'un concert : fonds immersifs (authentification, scanner, billets) |
| `flame` (#FF5A2C) | L'énergie de l'événement : couleur de marque, actions principales |
| `gold` | La valeur du billet : prix, accents |
| `paper` | Le papier du billet : fonds clairs |
| Titres | Bricolage Grotesque |
| Texte | Plus Jakarta Sans |

Motifs propres à la billetterie : encoches de billet (`ticket-notch`), lignes de découpe (`perforation`), talons datés, tampons « Entrée validée » / « Utilisé ».

Animations : apparition des écrans, billet qui sort de l'imprimante et confettis après un achat, ligne laser du scanner, tampon de validation, secousse en cas de code faux, compteurs animés du tableau de bord. Elles sont désactivées automatiquement si l'utilisateur a demandé à réduire les animations dans son système.

### Parcours de navigation

```
Connexion → Code secret → Choix du mode ─┬─ Client   : Découverte → Détail → Paiement → Mes billets
                                         └─ Marchand : Tableau de bord → Mes événements / Scanner
                        Profil (depuis les deux modes) : permutation de mode, paramètres, déconnexion
```

Chaque page est protégée par `RouteProtegee`. Un utilisateur non connecté est renvoyé vers la connexion. S'il n'a pas validé son code secret, il est renvoyé vers la saisie du code. Une page qui ne correspond pas au mode actif renvoie vers l'accueil de ce mode.

## Modèle de données (Firestore)

| Collection | Champs principaux | Accès |
|---|---|---|
| `users/{uid}` | `firstname`, `lastname`, `email`, `pin` (haché), `currentMode` | l'utilisateur lui-même |
| `events` | `title`, `description`, `date`, `location`, `price`, `tickets` (capacité), `availableTickets` (places restantes), `userId` (créateur) | lecture : tout utilisateur connecté ; écriture : le créateur |
| `tickets` | `ticket_id`, `event_id`, `user_id` (acheteur), `merchant_id` (propriétaire de l'événement), `price`, `status` (`valid` / `used`), `purchasedAt` | l'acheteur et le marchand de l'événement |
| `scanHistory` | `merchantId`, `ticketId`, `eventId`, `status`, `timestamp` | le marchand qui a scanné |

Le QR code d'un billet encode son `ticket_id`. Au scan, le billet n'est recherché que parmi ceux dont `merchant_id` est le marchand connecté.

## Sécurité

L'isolation des données est garantie **côté serveur** par les règles Firestore ([`firestore.rules`](firestore.rules)), pas seulement par l'interface :
- un profil n'est lisible et modifiable que par son propriétaire ;
- un événement n'est modifiable que par son créateur ; les autres utilisateurs peuvent seulement **diminuer** le nombre de places restantes, ce qui correspond à l'achat ;
- un billet ne peut être créé que pour soi-même, au prix de l'événement, et jamais pour son propre événement ;
- seul le marchand de l'événement peut passer un billet de `valid` à `used` ;
- tout ce qui n'est pas explicitement autorisé est refusé.

La clé `apiKey` visible dans `src/firebase.tsx` est normale pour une application Firebase : c'est un identifiant public, et ce sont les règles ci-dessus qui protègent les données.

## Installation

Prérequis : Node.js 18 ou plus récent.

```bash
npm install
npm run dev
```

L'application est alors disponible sur http://localhost:3000.

### Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production dans `dist/` (avec le service worker PWA) |
| `npm run preview` | Prévisualisation du build |
| `npm run lint` | Vérification ESLint |

### Déployer les règles Firestore

```bash
npx firebase-tools login
npx firebase-tools deploy --only firestore:rules --project tikapp-86d64
```

## Limites connues
- **Le paiement est simulé** : l'achat crée directement les billets, sans prestataire de paiement réel.
- L'achat se fait depuis le navigateur sans transaction Firestore. Deux achats simultanés du dernier billet pourraient donc dépasser la capacité. En production, l'achat passerait par une Cloud Function ou une transaction.
- Le code secret est vérifié dans le navigateur. Il protège l'accès à l'application sur l'appareil, mais ne remplace pas l'authentification Firebase.
