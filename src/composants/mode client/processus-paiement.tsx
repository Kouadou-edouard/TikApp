import React, { useState, useEffect } from "react";
import { ChevronLeft, CreditCard, Phone, AlertCircle, Check, Loader, CheckCircle, ArrowRight, Ticket } from "lucide-react";
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate, useLocation } from "react-router-dom";
import { db } from "../../firebase";
import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { getAuth, onAuthStateChanged } from "firebase/auth";

const PaymentProcess: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { eventId, ticketCount, totalPrice, eventTitle } = location.state || {};

  const [userId, setUserId] = useState<string | null>(null);
  const [paymentStep, setPaymentStep] = useState<"method" | "number" | "success">("method");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRedirecting, setIsRedirecting] = useState<boolean>(false);

  // ➔ Vérification de l'authentification Firebase
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
        console.log("✅ Utilisateur connecté :", user.uid);
      } else {
        console.warn("❌ Aucun utilisateur connecté. Redirection vers la page de connexion.");
        navigate("/login");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  // ➔ Vérification de l'existence de state dans le location
  useEffect(() => {
    if (!location.state) {
      console.warn("⚠️ Aucune information d'événement détectée. Redirection.");
      navigate("/");
    }
  }, [location, navigate]);

  // ➔ Fonction de paiement
  const handlePayment = async () => {
    if (!userId || !eventId) {
      alert("Erreur : utilisateur ou événement introuvable !");
      return;
    }

    setIsLoading(true);

    try {
      console.log("🔍 Vérification de l'existence de l'événement dans Firestore...");
      const eventRef = doc(db, "events", eventId);
      const eventSnap = await getDoc(eventRef);

      if (!eventSnap.exists()) {
        throw new Error("Événement introuvable !");
      }

      console.log("✅ Événement trouvé dans Firestore.");

      const eventData = eventSnap.data();
      if (eventData.availableTickets < ticketCount) {
        throw new Error("Pas assez de places disponibles !");
      }

      console.log("🎟️ Tickets disponibles. Création des tickets...");

      // ➔ Créer les tickets dans Firestore
      for (let i = 0; i < ticketCount; i++) {
        const ticketData = {
          ticket_id: uuidv4(),
          event_id: eventId,
          user_id: userId,
          qrcode: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${uuidv4()}`,
          status: "valid",
          purchasedAt: serverTimestamp(),
        };

        console.log("🔥 Ticket à envoyer :", ticketData);

        await addDoc(collection(db, "tickets"), ticketData);
      }

      console.log("✅ Tickets créés avec succès !");

      // ➔ Mise à jour du nombre de tickets disponibles
      console.log("🔄 Mise à jour du nombre de tickets disponibles...");
      await updateDoc(eventRef, {
        availableTickets: eventData.availableTickets - ticketCount,
      });

      console.log("✅ Mise à jour effectuée avec succès.");

      setIsLoading(false);
      setPaymentStep("success");
    } catch (error: any) {
      setIsLoading(false);
      console.error("🔥 Erreur de paiement :", error.message);
      alert(`Erreur de paiement : ${error.message}`);
    }
  };

  // ➔ Mini affichage pendant la redirection
  if (isRedirecting) {
    return (
      <div className="redirect-container">
        <div className="redirect-content">
          <div className="redirect-spinner"></div>
          <p className="redirect-text">Redirection en cours...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          /* CSS personnalisé pour le thème marron/noir */
          .payment-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 24px 0;
          }
          
          .payment-header {
            display: flex;
            align-items: center;
            margin-bottom: 32px;
          }
          
          .back-button {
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
          
          .back-button:hover {
            transform: translateX(-2px);
            box-shadow: 0 4px 20px rgba(139, 69, 19, 0.15) !important;
            background: rgba(255, 255, 255, 1) !important;
          }
          
          .back-button svg {
            color: #8B4513 !important;
          }
          
          .payment-title {
            font-size: 28px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            margin: 0 !important;
          }
          
          .summary-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            padding: 24px !important;
            margin-bottom: 32px;
          }
          
          .summary-title {
            font-size: 20px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin-bottom: 20px !important;
          }
          
          .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            font-size: 16px;
            color: #6B7280;
            font-weight: 500;
            border-bottom: 1px solid rgba(139, 69, 19, 0.1);
          }
          
          .summary-total {
            display: flex;
            justify-content: space-between;
            padding: 16px 0;
            font-size: 24px !important;
            font-weight: 800 !important;
            color: #8B4513 !important;
            margin-top: 12px;
          }
          
          .section-title {
            font-size: 20px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin-bottom: 20px !important;
          }
          
          .payment-method-button {
            background: rgba(255, 255, 255, 0.9) !important;
            border: 2px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 16px !important;
            padding: 20px !important;
            width: 100% !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            transition: all 0.3s ease !important;
            margin-bottom: 16px;
            text-align: left !important;
          }
          
          .payment-method-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(139, 69, 19, 0.15) !important;
            border-color: rgba(139, 69, 19, 0.3) !important;
            background: rgba(255, 255, 255, 1) !important;
          }
          
          .payment-method-icon {
            width: 48px;
            height: 48px;
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.1) 0%, rgba(101, 67, 33, 0.05) 100%);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 16px;
          }
          
          .payment-method-icon svg {
            color: #8B4513 !important;
          }
          
          .payment-method-info h3 {
            font-size: 18px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin: 0 0 4px 0 !important;
          }
          
          .payment-method-info p {
            font-size: 14px;
            color: #8B7355;
            margin: 0 !important;
          }
          
          .arrow-icon {
            color: #8B4513 !important;
            transform: rotate(180deg);
          }
          
          .input-card {
            background: rgba(255, 255, 255, 0.9) !important;
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 16px !important;
            padding: 24px !important;
            margin-bottom: 24px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05) !important;
          }
          
          .input-label {
            font-size: 14px !important;
            font-weight: 600 !important;
            color: #2C1810 !important;
            margin-bottom: 8px !important;
            display: block;
          }
          
          .phone-input {
            width: 100% !important;
            padding: 16px !important;
            border: 2px solid #E5E5E5 !important;
            border-radius: 12px !important;
            font-size: 16px !important;
            background: #FAFAFA !important;
            color: #2C1810 !important;
            font-weight: 500;
            transition: all 0.3s ease !important;
          }
          
          .phone-input:focus {
            outline: none !important;
            border-color: #8B4513 !important;
            background: #FFF !important;
            box-shadow: 0 0 0 4px rgba(139, 69, 19, 0.1) !important;
          }
          
          .phone-input::placeholder {
            color: #8B7355 !important;
          }
          
          .pay-button {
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
          }
          
          .pay-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 12px 48px rgba(139, 69, 19, 0.4) !important;
          }
          
          .pay-button:disabled {
            background: #E5E7EB !important;
            color: #9CA3AF !important;
            box-shadow: none !important;
            cursor: not-allowed !important;
          }
          
          .loading-spinner {
            width: 24px;
            height: 24px;
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-top: 3px solid white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          
          .success-container {
            text-align: center;
            padding: 40px 20px;
          }
          
          .success-icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px;
            box-shadow: 0 8px 32px rgba(16, 185, 129, 0.3);
          }
          
          .success-title {
            font-size: 28px !important;
            font-weight: 800 !important;
            color: #10B981 !important;
            margin-bottom: 12px !important;
          }
          
          .success-text {
            font-size: 16px;
            color: #6B7280;
            margin-bottom: 32px;
          }
          
          .redirect-container {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
          }
          
          .redirect-content {
            text-align: center;
          }
          
          .redirect-spinner {
            width: 48px;
            height: 48px;
            border: 4px solid rgba(139, 69, 19, 0.1);
            border-top: 4px solid #8B4513;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 16px;
          }
          
          .redirect-text {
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

      <div className="payment-container">
        <div className="container">
          {/* Header */}
          <div className="payment-header">
            <button className="back-button" onClick={() => navigate(-1)}>
              <ChevronLeft size={24} />
            </button>
            <h1 className="payment-title">Paiement</h1>
          </div>

          {/* Résumé de commande */}
          <div className="summary-card">
            <h2 className="summary-title">Résumé de la commande</h2>
            <div className="summary-row">
              <span>{eventTitle}</span>
              <span>{ticketCount} ticket(s)</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>{totalPrice} FCFA</span>
            </div>
          </div>

          {/* Étapes de paiement */}
          <div>
            {paymentStep === "method" && (
              <div>
                <h2 className="section-title">Choisir le mode de paiement</h2>
                <button
                  onClick={() => setPaymentStep("number")}
                  className="payment-method-button"
                >
                  <div className="d-flex align-items-center">
                    <div className="payment-method-icon">
                      <Phone size={24} />
                    </div>
                    <div className="payment-method-info">
                      <h3>Mobile Money</h3>
                      <p>Orange Money, MTN Mobile Money</p>
                    </div>
                  </div>
                  <ChevronLeft size={20} className="arrow-icon" />
                </button>
              </div>
            )}

            {paymentStep === "number" && (
              <div>
                <h2 className="section-title">Entrez votre numéro</h2>
                <div className="input-card">
                  <label htmlFor="phone" className="input-label">
                    Numéro Mobile Money
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="6XX XX XX XX"
                    className="phone-input"
                  />
                </div>

                <button
                  onClick={handlePayment}
                  className="pay-button"
                  disabled={phoneNumber.length < 9 || isLoading}
                >
                  {isLoading ? (
                    <div className="loading-spinner"></div>
                  ) : (
                    "Payer maintenant"
                  )}
                </button>
              </div>
            )}

            {paymentStep === "success" && (
              <div className="success-container">
                <div className="success-icon">
                  <CheckCircle size={48} color="white" />
                </div>
                <h2 className="success-title">Paiement réussi !</h2>
                <p className="success-text">
                  Vos tickets sont maintenant disponibles dans votre historique.
                </p>
                <button
                  className="pay-button"
                  onClick={() => navigate("/tickets")}
                >
                  <Ticket size={24} className="me-2" />
                  Voir mes tickets
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PaymentProcess;