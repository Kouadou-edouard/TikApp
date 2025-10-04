import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import LoginScreen from './composants/authentification/connexion.tsx';
import SignupScreen from './composants/authentification/inscription.tsx';
import WelcomeScreen from './composants/authentification/mode-connexion.tsx';
import SecretCodeScreen from './composants/authentification/code-secret.tsx';

import HomeDiscoveryScreen from './composants/mode client/decouverte-evenement.tsx';
import EventDetailScreen from './composants/mode client/detail-evenement.tsx';
import PaymentProcess from './composants/mode client/processus-paiement.tsx';
import TicketList from './composants/mode client/liste-tickets.tsx';

import MerchantDashboard from './composants/mode marchand/marchant-dashboard.tsx';
import PreviewMerchantEvents from './composants/mode marchand/marchant-events.tsx';
import PreviewCreateEvents from './composants/mode marchand/ajout-evenement.tsx';
import QRScanner from './composants/mode marchand/scanner.tsx';

import ProfilePreview from './composants/profile-utilisateur.tsx';

import './index.css';

function App() {
  return (
    <Router>
      <Routes>
      // Authentification
        <Route path="/" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
        <Route path="/welcome" element={<WelcomeScreen />} />
        <Route path="/secret-code" element={<SecretCodeScreen />} />

      // Mode client
        <Route path="/discovery-event" element={<HomeDiscoveryScreen />} />
        <Route path="/event/:eventId" element={<EventDetailScreen />} />
        <Route path="/payment/:eventId" element={<PaymentProcess />} />
        <Route path="/tickets" element={<TicketList />} />

      // Mode marchand
        <Route path="/dashboard-marchand" element={<MerchantDashboard />} />
        <Route path="/events" element={<PreviewMerchantEvents />} />
        <Route path="/create-event" element={<PreviewCreateEvents />} />
        <Route path="/scanner" element={<QRScanner />} />
      
      // Profil utilisateur
        <Route path="/profil" element={<ProfilePreview />} />
        <Route path="*" element={<Navigate to="/" />} /> {/* Redirection si l'URL est invalide */}
       </Routes>
  </Router>
  );
}

export default App;

/*

*/