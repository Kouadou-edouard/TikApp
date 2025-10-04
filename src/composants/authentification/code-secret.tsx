import React, { useState, useEffect } from 'react';
import { X, Delete, CheckCircle, Lock } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import { db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import bcrypt from 'bcryptjs';

const SecretCodeScreen: React.FC = () => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();
  const MAX_LENGTH = 4;

  // Récupération de l'UID stocké en session
  const userUID = localStorage.getItem("user_uid");

  useEffect(() => {
    if (!userUID) {
      navigate('/login');
    }
  }, [userUID, navigate]);

  const verifyCode = async () => {
    if (code.length !== MAX_LENGTH) {
      setError('Le code doit contenir 4 chiffres');
      return;
    }
  
    try {
      console.log("Vérification du code PIN pour UID:", userUID);
  
      const userDoc = await getDoc(doc(db, "users", userUID as string));
      if (!userDoc.exists()) {
        console.error("Utilisateur introuvable !");
        setError("Utilisateur introuvable !");
        return;
      }
  
      const userData = userDoc.data();
      console.log("Données utilisateur :", userData);
  
      const isMatch = await bcrypt.compare(code, userData.pin);
      console.log("Résultat du bcrypt.compare :", isMatch);
  
      if (isMatch) {
        setIsSuccess(true);
        setTimeout(() => {
          navigate('/welcome');
        }, 1500);
      } else {
        setError('Code incorrect');
        setCode('');
      }
    } catch (error) {
      console.error("Erreur lors de la vérification :", error);
      setError("Erreur lors de la vérification.");
    }
  };

  const handleConfirm = () => {
    verifyCode();
  };

  const handleNumberClick = (num: string) => {
    if (code.length < MAX_LENGTH) {
      setCode((prev) => prev + num);
      setError('');
    }
  };

  const handleDelete = () => {
    setCode(code.slice(0, -1));
    setError('');
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .pin-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #2C1810 0%, #1A0F0A 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            position: relative;
            overflow: hidden;
          }
          
          .pin-container::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: radial-gradient(circle at 30% 40%, rgba(139, 69, 19, 0.3) 0%, transparent 50%),
                        radial-gradient(circle at 70% 80%, rgba(101, 67, 33, 0.2) 0%, transparent 50%);
            pointer-events: none;
          }
          
          .pin-card {
            background: rgba(255, 255, 255, 0.98) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 32px !important;
            padding: 48px 40px !important;
            width: 100%;
            max-width: 420px;
            box-shadow: 0 32px 80px rgba(0, 0, 0, 0.4) !important;
            position: relative;
            z-index: 2;
          }
          
          .pin-lock-icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%);
            border-radius: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 32px;
            box-shadow: 0 8px 32px rgba(139, 69, 19, 0.4);
          }
          
          .pin-title {
            font-size: 26px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            text-align: center;
            margin-bottom: 32px !important;
            line-height: 1.3;
          }
          
          .pin-dots-container {
            display: flex;
            justify-content: center;
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .pin-dot {
            width: 16px;
            height: 16px;
            border-radius: 50%;
            transition: all 0.3s ease;
          }
          
          .pin-dot.filled {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%);
            box-shadow: 0 4px 12px rgba(139, 69, 19, 0.4);
            transform: scale(1.1);
          }
          
          .pin-dot.empty {
            background: #E5E7EB;
            border: 2px solid #D1D5DB;
          }
          
          .pin-error {
            background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.05) 100%);
            border: 1px solid #EF4444;
            border-radius: 12px;
            padding: 12px 16px;
            text-align: center;
            color: #DC2626;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 24px;
          }
          
          .pin-keypad {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 16px;
            margin-bottom: 24px;
          }
          
          .pin-key {
            width: 100%;
            aspect-ratio: 1;
            background: rgba(250, 250, 250, 0.8) !important;
            border: 2px solid #E5E5E5 !important;
            border-radius: 16px !important;
            font-size: 28px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            transition: all 0.2s ease !important;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .pin-key:hover {
            background: rgba(139, 69, 19, 0.1) !important;
            border-color: #8B4513 !important;
            transform: scale(1.05);
          }
          
          .pin-key:active {
            transform: scale(0.95);
          }
          
          .pin-delete-button {
            width: 100%;
            padding: 16px !important;
            background: rgba(239, 68, 68, 0.1) !important;
            border: 2px solid rgba(239, 68, 68, 0.2) !important;
            border-radius: 16px !important;
            color: #DC2626 !important;
            font-weight: 600 !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
            margin-bottom: 16px;
          }
          
          .pin-delete-button:hover {
            background: rgba(239, 68, 68, 0.15) !important;
            border-color: rgba(239, 68, 68, 0.3) !important;
          }
          
          .pin-confirm-button {
            width: 100% !important;
            padding: 18px !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 16px !important;
            font-size: 18px !important;
            font-weight: 700 !important;
            color: white !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 8px 32px rgba(139, 69, 19, 0.3) !important;
          }
          
          .pin-confirm-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 12px 48px rgba(139, 69, 19, 0.4) !important;
          }
          
          .pin-confirm-button:disabled {
            background: #E5E7EB !important;
            color: #9CA3AF !important;
            box-shadow: none !important;
            cursor: not-allowed !important;
          }
          
          .pin-success-container {
            text-align: center;
            padding: 20px;
          }
          
          .pin-success-icon {
            width: 100px;
            height: 100px;
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px;
            box-shadow: 0 12px 48px rgba(16, 185, 129, 0.4);
            animation: successPulse 1.5s ease-in-out infinite;
          }
          
          .pin-success-text {
            font-size: 24px !important;
            font-weight: 800 !important;
            color: #059669 !important;
            margin: 0;
          }
          
          @keyframes successPulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
        `
      }} />

      <div className="pin-container">
        <div className="pin-card">
          {isSuccess ? (
            <div className="pin-success-container">
              <div className="pin-success-icon">
                <CheckCircle size={56} color="white" />
              </div>
              <h2 className="pin-success-text">Code vérifié avec succès</h2>
            </div>
          ) : (
            <>
              <div className="pin-lock-icon">
                <Lock size={40} color="white" />
              </div>
              
              <h1 className="pin-title">Entrez votre code secret</h1>

              <div className="pin-dots-container">
                {[...Array(MAX_LENGTH)].map((_, index) => (
                  <div
                    key={index}
                    className={`pin-dot ${code.length > index ? 'filled' : 'empty'}`}
                  />
                ))}
              </div>

              {error && <div className="pin-error">{error}</div>}

              <div className="pin-keypad">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleNumberClick(num.toString())}
                    className="pin-key"
                  >
                    {num}
                  </button>
                ))}
                <div></div>
                <button
                  onClick={() => handleNumberClick('0')}
                  className="pin-key"
                >
                  0
                </button>
                <div></div>
              </div>

              <button
                onClick={handleDelete}
                className="pin-delete-button"
              >
                <Delete size={24} />
                Effacer
              </button>

              <button
                onClick={handleConfirm}
                className="pin-confirm-button"
                disabled={code.length !== MAX_LENGTH}
              >
                Confirmer
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default SecretCodeScreen;