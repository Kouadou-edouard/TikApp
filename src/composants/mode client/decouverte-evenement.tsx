import React, { useState, useEffect } from 'react';
import { Search, Filter, ChevronDown, User, MapPin, Calendar, Euro, Ticket } from 'lucide-react';
import { Button, Form, InputGroup, Row, Col, Card, Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { db } from '../../firebase';
import { collection, getDocs } from 'firebase/firestore';
import 'bootstrap/dist/css/bootstrap.min.css';

// Définition du type EventType
interface EventType {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  price: number;
  imageUrl: string;
}

const HomeDiscoveryScreen = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [events, setEvents] = useState<EventType[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<EventType[]>([]);

  // 🔄 Récupération des événements depuis Firestore avec try/catch pour éviter les plantages
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'events'));
        const eventsData = querySnapshot.docs.map(doc => {
          const data = doc.data();

          // 🕒 Conversion sécurisée du Timestamp Firestore en string lisible
          let dateStr = '';
          if (data.date?.seconds) {
            const dateObj = new Date(data.date.seconds * 1000);
            dateStr = dateObj.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });
          }

          return {
            id: doc.id,
            title: data.title,
            description: data.description,
            date: dateStr,
            location: data.location,
            price: data.price,
            imageUrl: data.imageUrl || '', // 📸 Prévention d'erreur si imageUrl est undefined
          } as EventType;
        });
        console.log("Événements récupérés :", eventsData);

        setEvents(eventsData);
        setFilteredEvents(eventsData);
      } catch (error) {
        console.error("Erreur lors du chargement des événements :", error); // 🔥 Log propre de l'erreur
      }
    };

    fetchEvents();
  }, []);

  // 🔎 Gestion de la recherche en temps réel
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);

    const filtered = events.filter(event => event.title.toLowerCase().includes(query));
    setFilteredEvents(filtered);
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          /* CSS personnalisé pour le thème marron/noir */
          .discovery-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          
          .discovery-header {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border-bottom: 1px solid rgba(139, 69, 19, 0.1) !important;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08) !important;
          }
          
          .search-input-group {
            background: #FAFAFA;
            border: 2px solid #E5E5E5;
            border-radius: 16px;
            overflow: hidden;
            transition: all 0.3s ease;
          }
          
          .search-input-group:focus-within {
            border-color: #8B4513;
            box-shadow: 0 0 0 4px rgba(139, 69, 19, 0.1);
          }
          
          .search-icon {
            background: transparent !important;
            border: none !important;
            color: #8B4513 !important;
            padding: 16px !important;
          }
          
          .search-input {
            background: transparent !important;
            border: none !important;
            font-size: 16px !important;
            color: #2C1810 !important;
            padding: 16px 20px 16px 0 !important;
          }
          
          .search-input:focus {
            box-shadow: none !important;
            background: transparent !important;
          }
          
          .search-input::placeholder {
            color: #8B7355 !important;
          }
          
          .profile-button {
            width: 50px !important;
            height: 50px !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 16px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.2) !important;
          }
          
          .profile-button:hover {
            transform: translateY(-2px) !important;
            box-shadow: 0 8px 24px rgba(139, 69, 19, 0.3) !important;
          }
          
          .event-card {
            background: rgba(255, 255, 255, 0.9) !important;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            overflow: hidden;
            transition: all 0.3s ease !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            margin-bottom: 24px;
          }
          
          .event-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 16px 48px rgba(0, 0, 0, 0.15) !important;
            border-color: rgba(139, 69, 19, 0.2) !important;
          }
          
          .event-image {
            height: 220px !important;
            object-fit: cover !important;
            width: 100% !important;
            border-bottom: 1px solid rgba(139, 69, 19, 0.1);
          }
          
          .event-body {
            padding: 24px !important;
          }
          
          .event-title {
            font-size: 20px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin-bottom: 16px !important;
            line-height: 1.3;
          }
          
          .event-detail {
            display: flex;
            align-items: center;
            margin-bottom: 12px;
            font-size: 14px !important;
            color: #6B7280 !important;
            font-weight: 500;
          }
          
          .event-detail-icon {
            width: 16px;
            height: 16px;
            margin-right: 8px;
            color: #8B4513 !important;
          }
          
          .event-price {
            font-size: 18px !important;
            font-weight: 700 !important;
            color: #8B4513 !important;
          }
          
          .view-event-button {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 12px 24px !important;
            font-weight: 600 !important;
            font-size: 14px !important;
            color: white !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.2) !important;
            margin-top: 16px;
          }
          
          .view-event-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 24px rgba(139, 69, 19, 0.3) !important;
          }
          
          .floating-button {
            position: fixed !important;
            bottom: 24px !important;
            right: 24px !important;
            z-index: 1000 !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 24px !important;
            padding: 16px 24px !important;
            font-weight: 600 !important;
            font-size: 16px !important;
            color: white !important;
            box-shadow: 0 8px 32px rgba(139, 69, 19, 0.4) !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
          }
          
          .floating-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 48px rgba(139, 69, 19, 0.5) !important;
          }
          
          .no-events {
            text-align: center;
            padding: 80px 20px;
            color: #8B7355;
          }
          
          .no-events h3 {
            font-size: 24px;
            font-weight: 600;
            color: #8B4513;
            margin-bottom: 12px;
          }
          
          .no-events p {
            font-size: 16px;
            margin: 0;
          }
        `
      }} />

      <div className="discovery-container">
        <header className="discovery-header sticky-top">
          <div className="container py-3">
            <div className="d-flex align-items-center gap-3">
              <div className="search-input-group flex-grow-1">
                <InputGroup className="border-0">
                  <InputGroup.Text className="search-icon">
                    <Search size={20} />
                  </InputGroup.Text>
                  <Form.Control
                    className="search-input"
                    type="text"
                    placeholder="Rechercher un événement..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                </InputGroup>
              </div>

              {/* Bouton Profil/Admin */}
              <Button
                className="profile-button"
                onClick={() => navigate("/profil")}
              >
                <User size={24} color="white" />
              </Button>
            </div>
          </div>
        </header>

        <Container className="py-4">
          {filteredEvents.length === 0 ? (
            <div className="no-events">
              <h3>Aucun événement trouvé</h3>
              <p>Essayez de modifier votre recherche ou revenez plus tard.</p>
            </div>
          ) : (
            <Row>
              {filteredEvents.map(event => (
                <Col key={event.id} lg={4} md={6} className="mb-4">
                  <Card className="event-card h-100">
                    {/* 🖼️ Affichage de l'image ou fallback par défaut */}
                    <Card.Img
                      className="event-image"
                      src={event.imageUrl || '/images/tikapp-events.png'} // ✅ Image de secours locale
                      alt={event.title}
                    />
                    <Card.Body className="event-body d-flex flex-column">
                      <Card.Title className="event-title">{event.title}</Card.Title>
                      
                      <div className="flex-grow-1">
                        <div className="event-detail">
                          <Calendar className="event-detail-icon" />
                          <span>{event.date}</span>
                        </div>
                        
                        <div className="event-detail">
                          <MapPin className="event-detail-icon" />
                          <span>{event.location}</span>
                        </div>
                        
                        <div className="event-detail">
                          <Euro className="event-detail-icon" />
                          <span className="event-price">{event.price} €</span>
                        </div>
                      </div>
                      
                      <Button 
                        className="view-event-button w-100"
                        onClick={() => navigate(`/event/${event.id}`)}
                      >
                        Voir événement
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Container>

        {/* 🎟️ Bouton flottant "Voir mes tickets" */}
        <Button
          className="floating-button"
          onClick={() => navigate("/tickets")}
        >
          <Ticket size={20} />
          Voir mes tickets
        </Button>
      </div>
    </>
  );
};

export default HomeDiscoveryScreen;