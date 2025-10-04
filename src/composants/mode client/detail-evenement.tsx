import React, { useEffect, useState } from "react";
import { ChevronLeft, Share2, Calendar, MapPin, Clock, Users, Plus, Minus, ShoppingCart } from "lucide-react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase"; // adapte le chemin si besoin

interface EventData {
  title: string;
  price: number;
  date: string;
  time: string;
  location: string;
  available: number;
  description: string;
  imageUrl?: string;
}

const EventDetailScreen: React.FC = () => {
  const navigate = useNavigate();
  const { eventId } = useParams();
  console.log("eventId reçu depuis l'URL :", eventId);

  const [ticketCount, setTicketCount] = useState<number>(1);
  const [event, setEvent] = useState<EventData | null>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!eventId) return;
  
      try {
        const docRef = doc(db, "events", eventId);
        const docSnap = await getDoc(docRef);
  
        if (docSnap.exists()) {
          const data = docSnap.data();
          setEvent({
            title: data.title,
            price: data.price,
            date: data.date.toDate().toLocaleDateString(), // conversion ici
            time: data.time ?? "", // ou convertis aussi si time est un timestamp
            location: data.location,
            available: data.available,
            description: data.description,
            imageUrl: data.imageUrl || "/api/placeholder/400/320",
          });
          
        } else {
          console.log("Aucun événement trouvé !");
        }
      } catch (error) {
        console.error("Erreur lors de la récupération de l'événement :", error);
      }
    };
  
    fetchEvent();
  }, [eventId]);

  if (!event) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">Chargement de l'événement...</p>
    </div>
  );

  const totalPrice = ticketCount * event.price;

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          /* CSS personnalisé pour le thème marron/noir */
          .event-detail-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          
          .event-image-container {
            position: relative;
            overflow: hidden;
            border-radius: 24px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
            margin-bottom: 32px;
          }
          
          .event-image {
            width: 100%;
            height: 320px;
            object-fit: cover;
            transition: transform 0.3s ease;
          }
          
          .event-image:hover {
            transform: scale(1.02);
          }
          
          .image-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 50%);
          }
          
          .header-buttons {
            position: absolute;
            top: 20px;
            left: 20px;
            right: 20px;
            display: flex;
            justify-content: space-between;
            z-index: 10;
          }
          
          .header-button {
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: none !important;
            border-radius: 16px !important;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
          }
          
          .header-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2) !important;
            background: rgba(255, 255, 255, 1) !important;
          }
          
          .header-button svg {
            color: #8B4513 !important;
          }
          
          .event-details-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 24px !important;
            box-shadow: 0 16px 64px rgba(0, 0, 0, 0.1) !important;
            padding: 32px !important;
            margin-top: -40px;
            position: relative;
            z-index: 2;
          }
          
          .event-title {
            font-size: 28px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            line-height: 1.2;
            margin-bottom: 12px !important;
          }
          
          .event-price {
            font-size: 24px !important;
            font-weight: 700 !important;
            color: #8B4513 !important;
            margin-bottom: 24px !important;
          }
          
          .event-info-list {
            list-style: none;
            padding: 0;
            margin: 0 0 32px 0;
          }
          
          .event-info-item {
            display: flex;
            align-items: center;
            padding: 12px 0;
            border-bottom: 1px solid rgba(139, 69, 19, 0.1);
            font-size: 16px;
            color: #4B5563;
            font-weight: 500;
          }
          
          .event-info-item:last-child {
            border-bottom: none;
          }
          
          .event-info-icon {
            width: 20px;
            height: 20px;
            color: #8B4513 !important;
            margin-right: 16px;
            flex-shrink: 0;
          }
          
          .description-section {
            margin-bottom: 32px;
          }
          
          .section-title {
            font-size: 20px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin-bottom: 16px !important;
          }
          
          .description-text {
            font-size: 16px;
            color: #6B7280;
            line-height: 1.6;
            margin: 0;
          }
          
          .ticket-selection-card {
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.05) 0%, rgba(101, 67, 33, 0.03) 100%) !important;
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            padding: 24px !important;
            margin-bottom: 32px;
          }
          
          .ticket-controls {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          
          .quantity-controls {
            display: flex;
            align-items: center;
            gap: 16px;
          }
          
          .quantity-button {
            width: 44px !important;
            height: 44px !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            color: white !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.2) !important;
          }
          
          .quantity-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 6px 24px rgba(139, 69, 19, 0.3) !important;
          }
          
          .quantity-button:disabled {
            background: #E5E7EB !important;
            box-shadow: none !important;
            cursor: not-allowed !important;
          }
          
          .quantity-display {
            font-size: 24px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            min-width: 60px;
            text-align: center;
          }
          
          .total-section {
            text-align: right;
          }
          
          .total-label {
            font-size: 14px;
            color: #8B7355;
            margin-bottom: 4px;
          }
          
          .total-price {
            font-size: 28px !important;
            font-weight: 800 !important;
            color: #8B4513 !important;
          }
          
          .buy-button {
            width: 100% !important;
            padding: 20px 24px !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 16px !important;
            font-size: 18px !important;
            font-weight: 700 !important;
            color: white !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 8px 32px rgba(139, 69, 19, 0.3) !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 12px !important;
          }
          
          .buy-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 48px rgba(139, 69, 19, 0.4) !important;
          }
          
          .loading-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
          }
          
          .loading-spinner {
            width: 48px;
            height: 48px;
            border: 4px solid rgba(139, 69, 19, 0.1);
            border-top: 4px solid #8B4513;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 16px;
          }
          
          .loading-text {
            font-size: 16px;
            color: #8B4513;
            font-weight: 500;
            margin: 0;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `
      }} />

      <div className="event-detail-container">
        <div className="container py-4">
          {/* Image Header */}
          <div className="event-image-container">
            <img
              src={event.imageUrl}
              alt={event.title}
              className="event-image"
            />
            <div className="image-overlay"></div>
            <div className="header-buttons">
              <button className="header-button" onClick={() => navigate(-1)}>
                <ChevronLeft size={24} />
              </button>
              <button className="header-button">
                <Share2 size={24} />
              </button>
            </div>
          </div>

          {/* Event Details Card */}
          <div className="event-details-card">
            {/* Title and Price */}
            <div className="mb-4">
              <h1 className="event-title">{event.title}</h1>
              <p className="event-price">{event.price} FCFA</p>
            </div>

            {/* Event Info */}
            <ul className="event-info-list">
              <li className="event-info-item">
                <Calendar className="event-info-icon" />
                <span>{event.date}</span>
              </li>
              <li className="event-info-item">
                <Clock className="event-info-icon" />
                <span>{event.time}</span>
              </li>
              <li className="event-info-item">
                <MapPin className="event-info-icon" />
                <span>{event.location}</span>
              </li>
              <li className="event-info-item">
                <Users className="event-info-icon" />
                <span>Places disponibles: {event.available}</span>
              </li>
            </ul>

            {/* Description */}
            <div className="description-section">
              <h2 className="section-title">Description</h2>
              <p className="description-text">{event.description}</p>
            </div>

            {/* Ticket Selection */}
            <div className="ticket-selection-card">
              <h2 className="section-title mb-3">Sélection des billets</h2>
              <div className="ticket-controls">
                <div className="quantity-controls">
                  <button 
                    className="quantity-button"
                    onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
                    disabled={ticketCount <= 1}
                  >
                    <Minus size={20} />
                  </button>
                  <span className="quantity-display">{ticketCount}</span>
                  <button 
                    className="quantity-button"
                    onClick={() => setTicketCount(Math.min(5, ticketCount + 1))}
                    disabled={ticketCount >= 5}
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="total-section">
                  <p className="total-label">Total</p>
                  <p className="total-price">{totalPrice} FCFA</p>
                </div>
              </div>
            </div>

            {/* Buy Button */}
            <button 
              className="buy-button"
              onClick={() =>
                navigate(`/payment/${eventId}`, {
                  state: {
                    eventId,          // <= ajoute cet eventId ici !
                    ticketCount,
                    totalPrice,
                    eventTitle: event.title,
                  },
                })
              }
            >
              <ShoppingCart size={24} />
              Acheter maintenant
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default EventDetailScreen;