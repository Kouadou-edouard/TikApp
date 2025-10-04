import React, { useState, useEffect } from 'react';
import { db } from '../../firebase';
import { collection, addDoc, doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { useNavigate, useParams } from 'react-router-dom';
import { getAuth } from 'firebase/auth';
import { ChevronLeft, Calendar, MapPin, DollarSign, Ticket, Image as ImageIcon, Save } from 'lucide-react';

const PreviewCreateEvent = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Concert');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [tickets, setTickets] = useState('');
  const [eventType, setEventType] = useState<'public' | 'private'>('public');

  const navigate = useNavigate();
  const { eventId } = useParams();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  const defaultImageUrl = '/images/tikapp-events.png';
  const [imageUrl, setImageUrl] = useState<string>(defaultImageUrl);

  useEffect(() => {
    if (eventId) {
      const fetchEvent = async () => {
        const eventRef = doc(db, 'events', eventId);
        const eventSnap = await getDoc(eventRef);
        if (eventSnap.exists()) {
          const data = eventSnap.data();
          setTitle(data.title);
          setDescription(data.description);
          setCategory(data.category);
          setDate(new Date(data.date.seconds * 1000).toISOString().slice(0, 16));
          setLocation(data.location);
          setPrice(data.price);
          setTickets(data.tickets);
          setImageUrl(data.imageUrl || defaultImageUrl);
        }
      };
      fetchEvent();
    }
  }, [eventId]);

  const handleSaveEvent = async () => {
    if (!title || !description || !date || !location || !price || !tickets) {
      alert('Veuillez remplir tous les champs');
      return;
    }
    if (!currentUser) {
      alert('Utilisateur non authentifié');
      return;
    }

    try {
      if (eventId) {
        await updateDoc(doc(db, 'events', eventId), {
          title,
          description,
          category,
          date: Timestamp.fromDate(new Date(date)),
          location,
          price: parseFloat(price),
          tickets: parseInt(tickets),
          imageUrl,
        });
        alert('Événement mis à jour avec succès !');
      } else {
        await addDoc(collection(db, 'events'), {
          title,
          description,
          category,
          date: Timestamp.fromDate(new Date(date)),
          location,
          price: parseFloat(price),
          tickets: parseInt(tickets),
          eventType,
          imageUrl,
          userId: currentUser.uid,
          createdAt: Timestamp.now(),
        });
        alert('Événement créé avec succès !');
      }
      navigate('/events');
    } catch (error) {
      console.error("Erreur lors de l'enregistrement de l'événement :", error);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .create-event-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 24px 0;
          }
          
          .create-event-header {
            display: flex;
            align-items: center;
            margin-bottom: 32px;
          }
          
          .back-button-create {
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
          
          .back-button-create:hover {
            transform: translateX(-2px);
            box-shadow: 0 4px 20px rgba(139, 69, 19, 0.15) !important;
            background: rgba(255, 255, 255, 1) !important;
          }
          
          .back-button-create svg {
            color: #8B4513 !important;
          }
          
          .create-event-title {
            font-size: 32px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            margin: 0 !important;
          }
          
          .form-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 24px !important;
            padding: 40px !important;
            box-shadow: 0 16px 64px rgba(0, 0, 0, 0.1) !important;
            max-width: 800px;
            margin: 0 auto;
          }
          
          .form-group-custom {
            margin-bottom: 24px;
          }
          
          .form-label-event {
            font-size: 14px !important;
            font-weight: 600 !important;
            color: #2C1810 !important;
            margin-bottom: 8px !important;
            display: block;
          }
          
          .form-input-event {
            width: 100% !important;
            padding: 16px !important;
            border: 2px solid #E5E5E5 !important;
            border-radius: 12px !important;
            font-size: 16px !important;
            background: #FAFAFA !important;
            color: #2C1810 !important;
            transition: all 0.3s ease !important;
          }
          
          .form-input-event:focus {
            outline: none !important;
            border-color: #8B4513 !important;
            background: #FFF !important;
            box-shadow: 0 0 0 4px rgba(139, 69, 19, 0.1) !important;
          }
          
          .form-textarea-event {
            min-height: 120px !important;
            resize: vertical;
          }
          
          .image-preview-section {
            margin-bottom: 24px;
            text-align: center;
          }
          
          .image-preview {
            max-width: 100%;
            max-height: 280px;
            border-radius: 16px;
            border: 2px solid rgba(139, 69, 19, 0.1);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
          }
          
          .image-label {
            display: flex;
            align-items: center;
            gap: 8px;
            justify-content: center;
            font-size: 14px;
            font-weight: 600;
            color: #8B7355;
            margin-bottom: 16px;
          }
          
          .save-event-button {
            width: 100% !important;
            padding: 18px 24px !important;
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
            margin-top: 32px;
          }
          
          .save-event-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 48px rgba(139, 69, 19, 0.4) !important;
          }
          
          .input-with-icon {
            position: relative;
          }
          
          .input-icon-left {
            position: absolute;
            left: 16px;
            top: 50%;
            transform: translateY(-50%);
            color: #8B4513;
            pointer-events: none;
          }
          
          .input-with-icon .form-input-event {
            padding-left: 48px !important;
          }
        `
      }} />

      <div className="create-event-container">
        <div className="container">
          {/* Header */}
          <div className="create-event-header">
            <button className="back-button-create" onClick={() => navigate('/events')}>
              <ChevronLeft size={24} />
            </button>
            <h1 className="create-event-title">{eventId ? 'Modifier' : 'Créer'} un événement</h1>
          </div>

          {/* Formulaire */}
          <div className="form-card">
            {/* Titre */}
            <div className="form-group-custom">
              <label className="form-label-event">Titre de l'événement</label>
              <input
                type="text"
                className="form-input-event"
                placeholder="Ex: Concert de Jazz au parc"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="form-group-custom">
              <label className="form-label-event">Description</label>
              <textarea
                className="form-input-event form-textarea-event"
                placeholder="Décrivez votre événement en détail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Date */}
            <div className="form-group-custom">
              <label className="form-label-event">Date et heure</label>
              <div className="input-with-icon">
                <Calendar className="input-icon-left" size={20} />
                <input
                  type="datetime-local"
                  className="form-input-event"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>

            {/* Lieu */}
            <div className="form-group-custom">
              <label className="form-label-event">Lieu</label>
              <div className="input-with-icon">
                <MapPin className="input-icon-left" size={20} />
                <input
                  type="text"
                  className="form-input-event"
                  placeholder="Ex: Stade Municipal, Abidjan"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>

            {/* Prix et Tickets */}
            <div className="row">
              <div className="col-md-6">
                <div className="form-group-custom">
                  <label className="form-label-event">Prix (F CFA)</label>
                  <div className="input-with-icon">
                    <DollarSign className="input-icon-left" size={20} />
                    <input
                      type="number"
                      className="form-input-event"
                      placeholder="5000"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="form-group-custom">
                  <label className="form-label-event">Nombre de tickets</label>
                  <div className="input-with-icon">
                    <Ticket className="input-icon-left" size={20} />
                    <input
                      type="number"
                      className="form-input-event"
                      placeholder="100"
                      value={tickets}
                      onChange={(e) => setTickets(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Type d'événement */}
            <div className="form-group-custom">
              <label className="form-label-event">Type d'événement</label>
              <select
                className="form-input-event"
                value={eventType}
                onChange={(e) => setEventType(e.target.value as 'public' | 'private')}
              >
                <option value="public">Public</option>
                <option value="private">Privé</option>
              </select>
            </div>

            {/* Aperçu de l'image */}
            <div className="image-preview-section">
              <div className="image-label">
                <ImageIcon size={20} />
                <span>Image de l'événement</span>
              </div>
              <img src={imageUrl} alt="Aperçu de l'événement" className="image-preview" />
            </div>

            {/* Bouton Enregistrer */}
            <button className="save-event-button" onClick={handleSaveEvent}>
              <Save size={24} />
              {eventId ? 'Mettre à jour l\'événement' : 'Créer l\'événement'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default PreviewCreateEvent;