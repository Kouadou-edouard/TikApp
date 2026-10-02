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
import { RoutePublique, RouteProtegee } from './composants/routes-protegees.tsx';
import { AuthProvider } from './contexte/AuthContext.tsx';
import { NotificationsProvider } from './composants/ui/Notifications.tsx';

import './index.css';

function App() {
  return (
    <AuthProvider>
      <NotificationsProvider>
        <Router>
          <Routes>
            {/* Authentification */}
            <Route path="/" element={<RoutePublique><LoginScreen /></RoutePublique>} />
            <Route path="/signup" element={<SignupScreen />} />
            <Route path="/secret-code" element={<RouteProtegee pinRequis={false}><SecretCodeScreen /></RouteProtegee>} />
            <Route path="/welcome" element={<RouteProtegee><WelcomeScreen /></RouteProtegee>} />

            {/* Mode client */}
            <Route path="/discovery-event" element={<RouteProtegee mode="client"><HomeDiscoveryScreen /></RouteProtegee>} />
            <Route path="/event/:eventId" element={<RouteProtegee mode="client"><EventDetailScreen /></RouteProtegee>} />
            <Route path="/payment/:eventId" element={<RouteProtegee mode="client"><PaymentProcess /></RouteProtegee>} />

            {/* Mode marchand */}
            <Route path="/dashboard-marchand" element={<RouteProtegee mode="merchant"><MerchantDashboard /></RouteProtegee>} />
            <Route path="/events" element={<RouteProtegee mode="merchant"><PreviewMerchantEvents /></RouteProtegee>} />
            <Route path="/create-event" element={<RouteProtegee mode="merchant"><PreviewCreateEvents /></RouteProtegee>} />
            <Route path="/scanner" element={<RouteProtegee mode="merchant"><QRScanner /></RouteProtegee>} />

            {/* Communs aux deux modes */}
            <Route path="/tickets" element={<RouteProtegee><TicketList /></RouteProtegee>} />
            <Route path="/profil" element={<RouteProtegee><ProfilePreview /></RouteProtegee>} />

            <Route path="*" element={<Navigate to="/" />} /> {/* Redirection si l'URL est invalide */}
          </Routes>
        </Router>
      </NotificationsProvider>
    </AuthProvider>
  );
}

export default App;
