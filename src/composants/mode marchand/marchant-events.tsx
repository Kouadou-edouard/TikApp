import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, query, where, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { getAuth } from 'firebase/auth';
import { Edit2, Trash2, Plus, ChevronLeft, Calendar, MapPin, DollarSign, Ticket, Image as ImageIcon, X } from 'lucide-react';

// Import Firestore Timestamp
import { Timestamp } from 'firebase/firestore';

// Définition du type EventType
type EventType = {
  id: string;
  title: string;
  description: string;
  date: Timestamp;
  location: string;
  price: number;
  tickets: number;
  imageUrl?: string;
  eventType: string;
};

const PreviewMerchantEvents = () => {
  const [events, setEvents] = useState<EventType[]>([]);
  const [editingEvent, setEditingEvent] = useState<EventType | null>(null);
  const [updatedTitle, setUpdatedTitle] = useState<string>('');
  const [updatedDate, setUpdatedDate] = useState<string>('');
  const [updatedDescription, setUpdatedDescription] = useState<string>('');
  const [updatedLocation, setUpdatedLocation] = useState<string>('');
  const [updatedPrice, setUpdatedPrice] = useState<string>('');
  const [updatedTickets, setUpdatedTickets] = useState<string>('');
  const [updatedImageUrl, setUpdatedImageUrl] = useState<string>('');
  const [updatedEventType, setUpdatedEventType] = useState<string>('public');

  const navigate = useNavigate();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  // 🔹 Chargement des événements de l'utilisateur
  useEffect(() => {
    if (currentUser) {
      const fetchEvents = async () => {
        const q = query(collection(db, 'events'), where('userId', '==', currentUser.uid));
        const querySnapshot = await getDocs(q);
        const eventsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as EventType));
        setEvents(eventsData);
      };
      fetchEvents();
    }
  }, [currentUser]);

  // 🔹 Suppression d'un événement
  const handleDelete = async (id: string) => {
    if (window.confirm("Voulez-vous vraiment supprimer cet événement ?")) {
      await deleteDoc(doc(db, 'events', id));
      setEvents(events.filter(event => event.id !== id));
    }
  };

  // 🔹 Passage en mode édition
  const handleEdit = (event: EventType) => {
    setEditingEvent(event);
    setUpdatedTitle(event.title);
    setUpdatedDescription(event.description);
    setUpdatedLocation(event.location);
    setUpdatedPrice(event.price.toString());
    setUpdatedTickets(event.tickets.toString());
    setUpdatedDate(event.date.toDate().toISOString().split('T')[0]);
    setUpdatedImageUrl(event.imageUrl || '');
    setUpdatedEventType(event.eventType);
    
    const dateObject = event.date.toDate();
    setUpdatedDate(dateObject.toISOString().split('T')[0]);
  };

  // 🔹 Mise à jour de l'événement
  const handleUpdate = async () => {
    if (editingEvent) {
      const newTimestamp = Timestamp.fromDate(new Date(updatedDate));

      const updatedEvent = {
        title: updatedTitle,
        description: updatedDescription,
        location: updatedLocation,
        price: parseFloat(updatedPrice),
        tickets: parseInt(updatedTickets),
        date: newTimestamp,
        eventType: updatedEventType,
        imageUrl: updatedImageUrl,
      };

      await updateDoc(doc(db, 'events', editingEvent.id), updatedEvent);
      setEvents(events.map(event => (event.id === editingEvent.id ? { ...event, ...updatedEvent } : event)));
      setEditingEvent(null);
    }
  };

  const handleBackToDashboard = () => {
    navigate("/dashboard-marchand");
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .merchant-events-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          
          .events-navbar {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
            padding: 16px 24px;
          }
          
          .back-dashboard-button {
            background: rgba(255, 255, 255, 0.2) !important;
            border: 1px solid rgba(255, 255, 255, 0.3) !important;
            border-radius: 12px !important;
            padding: 10px 20px !important;
            font-weight: 600 !important;
            color: white !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
          }
          
          .back-dashboard-button:hover {
            background: rgba(255, 255, 255, 0.3) !important;
            transform: translateX(-2px);
          }
          
          .add-event-button {
            background: white !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 10px 20px !important;
            font-weight: 600 !important;
            color: #8B4513 !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
          }
          
          .add-event-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 24px rgba(0, 0, 0, 0.15) !important;
          }
          
          .events-title {
            font-size: 32px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            text-align: center;
            margin: 32px 0 !important;
          }
          
          .event-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            padding: 24px !important;
            margin-bottom: 20px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            transition: all 0.3s ease;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
          }
          
          .event-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 48px rgba(0, 0, 0, 0.12) !important;
          }
          
          .event-image {
            width: 180px;
            height: 120px;
            object-fit: cover;
            border-radius: 12px;
            margin-bottom: 16px;
            border: 1px solid rgba(139, 69, 19, 0.1);
          }
          
          .event-title-text {
            font-size: 22px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin-bottom: 12px !important;
          }
          
          .event-info-row {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 15px;
            color: #6B7280;
            margin-bottom: 8px;
            font-weight: 500;
          }
          
          .event-info-icon {
            width: 16px;
            height: 16px;
            color: #8B4513 !important;
          }
          
          .event-type-badge-public {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: white;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            display: inline-block;
            margin-top: 12px;
          }
          
          .event-type-badge-private {
            background: linear-gradient(135deg, #6B7280 0%, #4B5563 100%);
            color: white;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            display: inline-block;
            margin-top: 12px;
          }
          
          .event-actions {
            display: flex;
            gap: 12px;
            flex-shrink: 0;
          }
          
          .action-button {
            width: 40px;
            height: 40px;
            border-radius: 12px;
            border: none;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            cursor: pointer;
          }
          
          .edit-button {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(37, 99, 235, 0.05) 100%);
          }
          
          .edit-button:hover {
            background: linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.1) 100%);
            transform: translateY(-2px);
          }
          
          .edit-button svg {
            color: #3B82F6 !important;
          }
          
          .delete-button {
            background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.05) 100%);
          }
          
          .delete-button:hover {
            background: linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.1) 100%);
            transform: translateY(-2px);
          }
          
          .delete-button svg {
            color: #EF4444 !important;
          }
          
          .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1050;
            padding: 20px;
          }
          
          .modal-content-custom {
            background: white;
            border-radius: 24px;
            padding: 32px;
            max-width: 600px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
            box-shadow: 0 20px 80px rgba(0, 0, 0, 0.3);
          }
          
          .modal-header-custom {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
          }
          
          .modal-title-custom {
            font-size: 24px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin: 0 !important;
          }
          
          .close-modal-button {
            width: 36px;
            height: 36px;
            border-radius: 8px;
            border: none;
            background: rgba(139, 69, 19, 0.1);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.3s ease;
          }
          
          .close-modal-button:hover {
            background: rgba(139, 69, 19, 0.2);
          }
          
          .close-modal-button svg {
            color: #8B4513 !important;
          }
          
          .form-label-custom {
            font-size: 14px !important;
            font-weight: 600 !important;
            color: #2C1810 !important;
            margin-bottom: 8px !important;
            display: block;
          }
          
          .form-input-custom {
            width: 100% !important;
            padding: 14px 16px !important;
            border: 2px solid #E5E5E5 !important;
            border-radius: 12px !important;
            font-size: 15px !important;
            background: #FAFAFA !important;
            color: #2C1810 !important;
            transition: all 0.3s ease !important;
            margin-bottom: 16px !important;
          }
          
          .form-input-custom:focus {
            outline: none !important;
            border-color: #8B4513 !important;
            background: #FFF !important;
            box-shadow: 0 0 0 4px rgba(139, 69, 19, 0.1) !important;
          }
          
          .form-textarea-custom {
            min-height: 100px !important;
            resize: vertical;
          }
          
          .modal-actions {
            display: flex;
            gap: 12px;
            margin-top: 24px;
          }
          
          .save-button {
            flex: 1;
            padding: 14px 24px !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            font-size: 16px !important;
            font-weight: 600 !important;
            color: white !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3) !important;
          }
          
          .save-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 24px rgba(139, 69, 19, 0.4) !important;
          }
          
          .cancel-button {
            flex: 1;
            padding: 14px 24px !important;
            background: #F5F5F5 !important;
            border: none !important;
            border-radius: 12px !important;
            font-size: 16px !important;
            font-weight: 600 !important;
            color: #6B7280 !important;
            transition: all 0.3s ease !important;
          }
          
          .cancel-button:hover {
            background: #E5E5E5 !important;
          }
        `
      }} />

      <div className="merchant-events-container">
        {/* Navbar */}
        <nav className="events-navbar">
          <div className="container-fluid d-flex justify-content-between align-items-center">
            <button className="back-dashboard-button" onClick={handleBackToDashboard}>
              <ChevronLeft size={20} />
              Retour au tableau de bord
            </button>
            <button className="add-event-button" onClick={() => navigate('/create-event')}>
              <Plus size={20} />
              Ajouter un nouvel événement
            </button>
          </div>
        </nav>

        <div className="container py-4">
          <h1 className="events-title">Mes Événements</h1>

          {/* Liste des événements */}
          <div>
            {events.map(event => (
              <div key={event.id} className="event-card">
                <div style={{ flex: 1 }}>
                  {/* Image de l'événement */}
                  <img
                    src={event.imageUrl && event.imageUrl.trim() !== '' ? event.imageUrl : '/images/tikapp-events.png'}
                    alt={event.title}
                    className="event-image"
                  />

                  <h5 className="event-title-text">{event.title}</h5>
                  
                  <div className="event-info-row">
                    <Calendar className="event-info-icon" />
                    <span>{event.date.toDate().toLocaleDateString()}</span>
                  </div>
                  
                  <div className="event-info-row">
                    <MapPin className="event-info-icon" />
                    <span>{event.location}</span>
                  </div>
                  
                  <div className="event-info-row">
                    <DollarSign className="event-info-icon" />
                    <span>{event.price} F CFA</span>
                  </div>
                  
                  <div className="event-info-row">
                    <Ticket className="event-info-icon" />
                    <span>{event.tickets} tickets disponibles</span>
                  </div>
                  
                  <p style={{ fontSize: '14px', color: '#8B7355', marginTop: '12px', marginBottom: '0' }}>
                    {event.description}
                  </p>
                  
                  <span className={event.eventType && event.eventType === 'public' ? 'event-type-badge-public' : 'event-type-badge-private'}>
                    {event.eventType ? event.eventType : 'NON DÉFINI'}
                  </span>
                </div>
                
                <div className="event-actions">
                  <button className="action-button edit-button" onClick={() => handleEdit(event)}>
                    <Edit2 size={20} />
                  </button>
                  <button className="action-button delete-button" onClick={() => handleDelete(event.id)}>
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Modal de modification */}
          {editingEvent && (
            <div className="modal-overlay" onClick={() => setEditingEvent(null)}>
              <div className="modal-content-custom" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header-custom">
                  <h4 className="modal-title-custom">Modifier l'événement</h4>
                  <button className="close-modal-button" onClick={() => setEditingEvent(null)}>
                    <X size={20} />
                  </button>
                </div>

                <div>
                  <label className="form-label-custom">Titre</label>
                  <input
                    type="text"
                    className="form-input-custom"
                    value={updatedTitle}
                    onChange={(e) => setUpdatedTitle(e.target.value)}
                  />

                  <label className="form-label-custom">Lieu</label>
                  <input
                    type="text"
                    className="form-input-custom"
                    value={updatedLocation}
                    onChange={(e) => setUpdatedLocation(e.target.value)}
                  />

                  <label className="form-label-custom">Description</label>
                  <textarea
                    className="form-input-custom form-textarea-custom"
                    value={updatedDescription}
                    onChange={(e) => setUpdatedDescription(e.target.value)}
                  />

                  <label className="form-label-custom">Prix (F CFA)</label>
                  <input
                    type="number"
                    className="form-input-custom"
                    value={updatedPrice}
                    onChange={(e) => setUpdatedPrice(e.target.value)}
                  />

                  <label className="form-label-custom">Nombre de tickets</label>
                  <input
                    type="number"
                    className="form-input-custom"
                    value={updatedTickets}
                    onChange={(e) => setUpdatedTickets(e.target.value)}
                  />

                  <label className="form-label-custom">Date</label>
                  <input
                    type="date"
                    className="form-input-custom"
                    value={updatedDate}
                    onChange={(e) => setUpdatedDate(e.target.value)}
                  />

                  <label className="form-label-custom">URL de l'image</label>
                  <input
                    type="text"
                    className="form-input-custom"
                    value={updatedImageUrl}
                    onChange={(e) => setUpdatedImageUrl(e.target.value)}
                  />

                  <label className="form-label-custom">Type d'événement</label>
                  <select className="form-input-custom" value={updatedEventType} onChange={(e) => setUpdatedEventType(e.target.value)}>
                    <option value="public">Public</option>
                    <option value="private">Privé</option>
                  </select>
                </div>

                <div className="modal-actions">
                  <button className="save-button" onClick={handleUpdate}>
                    Enregistrer
                  </button>
                  <button className="cancel-button" onClick={() => setEditingEvent(null)}>
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default PreviewMerchantEvents;