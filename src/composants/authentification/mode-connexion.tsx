import React, { useState } from 'react';
import { ShoppingBag, Store, ArrowRight, LogIn } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';

const WelcomeScreen = () => {
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (selectedMode) {
      if (selectedMode === 'client') {
        navigate('/discovery-event');
      } else if (selectedMode === 'merchant') {
        navigate('/dashboard-marchand');
      }
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          /* CSS personnalisé pour le thème marron/noir */
          .welcome-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #2C1810 0%, #1A0F0A 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            position: relative;
            overflow: hidden;
          }
          
          .welcome-container::before {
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
          
          .logo-section {
            position: relative;
            z-index: 2;
            padding-top: 80px;
            padding-bottom: 60px;
          }
          
          .logo-title {
            font-size: 56px !important;
            font-weight: 800 !important;
            color: white !important;
            text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            letter-spacing: -0.02em;
            margin-bottom: 24px !important;
          }
          
          .logo-subtitle {
            font-size: 18px !important;
            color: rgba(255, 255, 255, 0.8) !important;
            font-weight: 400;
            line-height: 1.6;
            max-width: 300px;
            margin: 0 auto;
          }
          
          .selection-card {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(255, 255, 255, 0.98) !important;
            backdrop-filter: blur(20px);
            border-top-left-radius: 32px !important;
            border-top-right-radius: 32px !important;
            min-height: 420px;
            box-shadow: 0 -8px 40px rgba(0, 0, 0, 0.2);
            border-top: 1px solid rgba(139, 69, 19, 0.1);
          }
          
          .selection-title {
            font-size: 26px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            line-height: 1.3;
            margin-bottom: 32px !important;
          }
          
          .mode-button {
            background: rgba(255, 255, 255, 0.8) !important;
            border: 2px solid #E5E5E5 !important;
            border-radius: 16px !important;
            padding: 20px !important;
            transition: all 0.3s ease !important;
            text-align: left !important;
            width: 100%;
            margin-bottom: 16px;
          }
          
          .mode-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(139, 69, 19, 0.15) !important;
            border-color: #8B4513 !important;
          }
          
          .mode-button.selected {
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.1) 0%, rgba(101, 67, 33, 0.05) 100%) !important;
            border-color: #8B4513 !important;
            box-shadow: 0 4px 20px rgba(139, 69, 19, 0.2) !important;
          }
          
          .mode-icon-wrapper {
            width: 56px;
            height: 56px;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            margin-right: 16px;
          }
          
          .mode-icon-wrapper.default {
            background: #F5F5F5;
          }
          
          .mode-icon-wrapper.selected {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%);
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3);
          }
          
          .mode-icon {
            width: 24px;
            height: 24px;
            transition: all 0.3s ease;
          }
          
          .mode-icon.default {
            color: #8B4513;
          }
          
          .mode-icon.selected {
            color: white;
          }
          
          .mode-title {
            font-size: 18px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin-bottom: 6px !important;
          }
          
          .mode-description {
            font-size: 14px !important;
            color: #6B7280 !important;
            margin: 0 !important;
            line-height: 1.4;
          }
          
          .arrow-icon {
            width: 20px;
            height: 20px;
            transition: all 0.3s ease;
            margin-left: auto;
          }
          
          .arrow-icon.default {
            opacity: 0;
            transform: translateX(-16px);
            color: #8B4513;
          }
          
          .arrow-icon.selected {
            opacity: 1;
            transform: translateX(0);
            color: #8B4513;
          }
          
          .continue-button {
            padding: 18px 24px !important;
            border-radius: 16px !important;
            font-size: 16px !important;
            font-weight: 600 !important;
            border: none !important;
            transition: all 0.3s ease !important;
            margin-top: 32px;
          }
          
          .continue-button.enabled {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            color: white !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3) !important;
          }
          
          .continue-button.enabled:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 24px rgba(139, 69, 19, 0.4) !important;
          }
          
          .continue-button.disabled {
            background: #F5F5F5 !important;
            color: #9CA3AF !important;
            cursor: not-allowed !important;
          }
        `
      }} />

      <div className="welcome-container">
        {/* Section Logo et Texte d'accueil */}
        <div className="logo-section text-center px-4">
          <h1 className="logo-title">TIKAPP</h1>
          <p className="logo-subtitle">
            Achetez et vendez vos tickets en toute simplicité
          </p>
        </div>

        {/* Carte de sélection du mode */}
        <div className="selection-card px-4 py-5">
          <h2 className="selection-title text-center">
            Comment souhaitez-vous utiliser TIKAPP ?
          </h2>

          <div>
            {/* Mode Client */}
            <button
              onClick={() => setSelectedMode('client')}
              className={`mode-button ${selectedMode === 'client' ? 'selected' : ''}`}
            >
              <div className="d-flex align-items-center">
                <div className={`mode-icon-wrapper ${selectedMode === 'client' ? 'selected' : 'default'}`}>
                  <ShoppingBag className={`mode-icon ${selectedMode === 'client' ? 'selected' : 'default'}`} />
                </div>
                <div className="flex-grow-1">
                  <h3 className="mode-title">Mode Client</h3>
                  <p className="mode-description">
                    Achetez des tickets pour vos événements favoris
                  </p>
                </div>
                <ArrowRight className={`arrow-icon ${selectedMode === 'client' ? 'selected' : 'default'}`} />
              </div>
            </button>

            {/* Mode Marchand */}
            <button
              onClick={() => setSelectedMode('merchant')}
              className={`mode-button ${selectedMode === 'merchant' ? 'selected' : ''}`}
            >
              <div className="d-flex align-items-center">
                <div className={`mode-icon-wrapper ${selectedMode === 'merchant' ? 'selected' : 'default'}`}>
                  <Store className={`mode-icon ${selectedMode === 'merchant' ? 'selected' : 'default'}`} />
                </div>
                <div className="flex-grow-1">
                  <h3 className="mode-title">Mode Marchand</h3>
                  <p className="mode-description">
                    Créez et gérez vos propres événements
                  </p>
                </div>
                <ArrowRight className={`arrow-icon ${selectedMode === 'merchant' ? 'selected' : 'default'}`} />
              </div>
            </button>
          </div>

          {/* Bouton Continuer */}
          <button
            onClick={handleContinue}
            disabled={!selectedMode}
            className={`continue-button w-100 d-flex align-items-center justify-content-center gap-2 ${
              selectedMode ? 'enabled' : 'disabled'
            }`}
          >
            <span>Continuer</span>
            <LogIn size={20} />
          </button>
        </div>
      </div>
    </>
  );
};

export default WelcomeScreen;