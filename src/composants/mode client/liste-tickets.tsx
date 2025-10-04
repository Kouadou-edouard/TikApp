import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import { QrCode, Calendar, Clock, MapPin, ChevronDown, Search, Loader2, ChevronLeft, Ticket as TicketIcon } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Définition du type pour les statuts
type TicketStatus = 'valid' | 'used' | 'expired';

// Interface pour un ticket
interface Ticket {
  id: string;
  eventName: string;
  date: string;
  time: string;
  location: string;
  status: TicketStatus;
  qrCode: string;
  quantity: number;
}

const TicketsList: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // ➡️ Récupération de l'utilisateur connecté
  const userId = getAuth().currentUser?.uid;

  useEffect(() => {
    const fetchTickets = async () => {
      if (!userId) return;
      try {
        const ticketsRef = collection(db, 'tickets');
        const q = query(ticketsRef, where('user_id', '==', userId));
        const querySnapshot = await getDocs(q);

        const fetchedTickets: Ticket[] = [];
        for (const doc of querySnapshot.docs) {
          const ticketData = doc.data();
          const eventRef = ticketData.event_id;
          
          // Récupérer les détails de l'événement
          const eventSnap = await getDocs(query(collection(db, "events"), where("__name__", "==", eventRef)));
          if (!eventSnap.empty) {
            const eventData = eventSnap.docs[0].data();
            fetchedTickets.push({
              id: doc.id,
              eventName: eventData.title,
              date: eventData.date.toDate().toLocaleDateString(),
              time: eventData.date.toDate().toLocaleTimeString(),
              location: eventData.location,
              status: ticketData.status as TicketStatus,
              qrCode: ticketData.qrcode,
              quantity: 1,
            });
          }
        }
        setTickets(fetchedTickets);
      } catch (error) {
        console.error("Erreur lors de la récupération des tickets :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [userId]);

  // Fonction pour récupérer la couleur du statut
  const getStatusClass = (status: TicketStatus): string => {
    switch (status) {
      case 'valid':
        return 'status-badge status-valid';
      case 'used':
        return 'status-badge status-used';
      case 'expired':
        return 'status-badge status-expired';
      default:
        return 'status-badge';
    }
  };

  // Filtrage de la recherche
  const filteredTickets = tickets.filter(ticket =>
    ticket.eventName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          /* CSS personnalisé pour le thème marron/noir */
          .tickets-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 24px 0;
          }
          
          .tickets-header {
            display: flex;
            align-items: center;
            margin-bottom: 32px;
          }
          
          .back-button-tickets {
            width: 48px !important;
            height: 48px !important;
            background: rgba(255, 255, 255, 0.9) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 16px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            transition: all 0.3s ease !important;
            margin-right: 16px;
          }
          
          .back-button-tickets:hover {
            transform: translateX(-2px);
            box-shadow: 0 4px 20px rgba(139, 69, 19, 0.15) !important;
            background: rgba(255, 255, 255, 1) !important;
          }
          
          .back-button-tickets svg {
            color: #8B4513 !important;
          }
          
          .tickets-title {
            font-size: 32px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            margin: 0 !important;
          }
          
          .search-container {
            background: rgba(255, 255, 255, 0.9);
            border: 2px solid #E5E5E5;
            border-radius: 16px;
            overflow: hidden;
            transition: all 0.3s ease;
            margin-bottom: 32px;
          }
          
          .search-container:focus-within {
            border-color: #8B4513;
            box-shadow: 0 0 0 4px rgba(139, 69, 19, 0.1);
          }
          
          .search-icon-wrapper {
            background: transparent !important;
            border: none !important;
            padding: 16px !important;
          }
          
          .search-icon {
            color: #8B4513 !important;
          }
          
          .search-input-tickets {
            background: transparent !important;
            border: none !important;
            font-size: 16px !important;
            color: #2C1810 !important;
            padding: 16px 20px 16px 0 !important;
          }
          
          .search-input-tickets:focus {
            box-shadow: none !important;
            outline: none !important;
          }
          
          .search-input-tickets::placeholder {
            color: #8B7355 !important;
          }
          
          .loading-container-tickets {
            text-align: center;
            padding: 80px 20px;
          }
          
          .loading-spinner-tickets {
            width: 48px;
            height: 48px;
            border: 4px solid rgba(139, 69, 19, 0.1);
            border-top: 4px solid #8B4513;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 16px;
          }
          
          .loading-text-tickets {
            font-size: 16px;
            color: #8B4513;
            font-weight: 500;
          }
          
          .ticket-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            margin-bottom: 20px;
            overflow: hidden;
            transition: all 0.3s ease;
          }
          
          .ticket-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 48px rgba(0, 0, 0, 0.12) !important;
          }
          
          .ticket-card-body {
            padding: 24px !important;
          }
          
          .ticket-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 20px;
          }
          
          .ticket-event-name {
            font-size: 20px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin: 0 0 8px 0 !important;
          }
          
          .ticket-quantity {
            font-size: 14px;
            color: #8B7355;
            margin: 0;
          }
          
          .status-badge {
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 600;
            white-space: nowrap;
          }
          
          .status-valid {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: white;
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
          }
          
          .status-used {
            background: #E5E7EB;
            color: #6B7280;
          }
          
          .status-expired {
            background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
            color: white;
            box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
          }
          
          .ticket-info-list {
            list-style: none;
            padding: 0;
            margin: 0;
          }
          
          .ticket-info-item {
            display: flex;
            align-items: center;
            padding: 10px 0;
            font-size: 15px;
            color: #6B7280;
            font-weight: 500;
          }
          
          .ticket-info-icon {
            width: 18px;
            height: 18px;
            color: #8B4513 !important;
            margin-right: 12px;
            flex-shrink: 0;
          }
          
          .qr-section {
            text-align: center;
            padding: 24px;
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.03) 0%, rgba(101, 67, 33, 0.02) 100%);
            border-radius: 16px;
            margin-top: 20px;
          }
          
          .qr-code-image {
            max-width: 200px;
            width: 100%;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            margin-bottom: 16px;
          }
          
          .qr-code-text {
            font-size: 13px;
            color: #8B7355;
            margin-bottom: 8px;
            font-weight: 500;
          }
          
          .qr-instruction {
            font-size: 12px;
            color: #9CA3AF;
            margin: 0;
          }
          
          .show-qr-button {
            width: 100% !important;
            padding: 16px !important;
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.05) 0%, rgba(101, 67, 33, 0.03) 100%) !important;
            border: 2px solid rgba(139, 69, 19, 0.15) !important;
            border-top: 2px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 0 0 20px 20px !important;
            color: #8B4513 !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
          }
          
          .show-qr-button:hover {
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.1) 0%, rgba(101, 67, 33, 0.05) 100%) !important;
            border-color: rgba(139, 69, 19, 0.25) !important;
          }
          
          .chevron-icon {
            transition: transform 0.3s ease;
          }
          
          .chevron-icon.rotated {
            transform: rotate(180deg);
          }
          
          .empty-state {
            text-align: center;
            padding: 80px 20px;
          }
          
          .empty-icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.1) 0%, rgba(101, 67, 33, 0.05) 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px;
          }
          
          .empty-icon svg {
            color: #8B4513 !important;
          }
          
          .empty-title {
            font-size: 20px;
            font-weight: 700;
            color: #8B4513;
            margin-bottom: 8px;
          }
          
          .empty-text {
            font-size: 15px;
            color: #8B7355;
            margin: 0;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `
      }} />

      <div className="tickets-container">
        <div className="container">
          {/* Header */}
          <div className="tickets-header">
            <button className="back-button-tickets" onClick={() => navigate('/profil')}>
              <ChevronLeft size={24} />
            </button>
            <h1 className="tickets-title">Mes Tickets</h1>
          </div>

          {/* Barre de recherche */}
          <div className="search-container">
            <div className="input-group">
              <span className="input-group-text search-icon-wrapper">
                <Search className="search-icon" size={20} />
              </span>
              <input
                type="text"
                className="form-control search-input-tickets"
                placeholder="Rechercher un ticket..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Contenu */}
          {loading ? (
            <div className="loading-container-tickets">
              <div className="loading-spinner-tickets"></div>
              <p className="loading-text-tickets">Chargement des tickets...</p>
            </div>
          ) : filteredTickets.length > 0 ? (
            filteredTickets.map((ticket) => (
              <div key={ticket.id} className="ticket-card">
                <div className="ticket-card-body">
                  <div className="ticket-header">
                    <div>
                      <h5 className="ticket-event-name">{ticket.eventName}</h5>
                      <p className="ticket-quantity">{ticket.quantity} ticket</p>
                    </div>
                    <span className={getStatusClass(ticket.status)}>
                      {ticket.status === 'valid' ? 'Valide' : ticket.status === 'used' ? 'Utilisé' : 'Expiré'}
                    </span>
                  </div>
                  
                  <ul className="ticket-info-list">
                    <li className="ticket-info-item">
                      <Calendar className="ticket-info-icon" />
                      <span>{ticket.date}</span>
                    </li>
                    <li className="ticket-info-item">
                      <Clock className="ticket-info-icon" />
                      <span>{ticket.time}</span>
                    </li>
                    <li className="ticket-info-item">
                      <MapPin className="ticket-info-icon" />
                      <span>{ticket.location}</span>
                    </li>
                  </ul>
                  
                  {selectedTicket === ticket.id && (
                    <div className="qr-section">
                      <img src={ticket.qrCode} alt="QR Code" className="qr-code-image" />
                      <p className="qr-code-text">Code: {ticket.qrCode}</p>
                      <small className="qr-instruction">Présentez ce QR code à l'entrée de l'événement</small>
                    </div>
                  )}
                </div>
                
                <button
                  className="show-qr-button"
                  onClick={() => setSelectedTicket(selectedTicket === ticket.id ? null : ticket.id)}
                >
                  <QrCode size={20} />
                  {selectedTicket === ticket.id ? 'Masquer le QR Code' : 'Voir le QR Code'}
                  <ChevronDown 
                    size={20} 
                    className={`chevron-icon ${selectedTicket === ticket.id ? 'rotated' : ''}`} 
                  />
                </button>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <TicketIcon size={40} />
              </div>
              <h3 className="empty-title">Aucun ticket trouvé</h3>
              <p className="empty-text">
                {searchTerm ? 'Essayez de modifier votre recherche' : 'Vous n\'avez pas encore de tickets'}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TicketsList;