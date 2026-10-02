import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/bricolage-grotesque';
import './index.css';
import App from './App.tsx';
// Enregistrement du service worker
import { registerSW } from 'virtual:pwa-register';

registerSW({
  onNeedRefresh() {
    console.log("Nouvelle version disponible, rafraîchissez la page !");
  },
  onOfflineReady() {
    console.log("L'application est prête à fonctionner hors ligne !");
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
