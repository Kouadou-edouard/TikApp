import React, { useState } from 'react';
import { ChevronLeft, Eye, EyeOff, Phone, User, Lock, Calendar, Mail, Shield } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import bcrypt from "bcryptjs";

// Import Firebase
import { auth, db } from "../../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";

const SignupScreen = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    birthDate: '',
    password: '',
    confirmPassword: '',
    pin: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    if (formData.password.length < 6) {
      alert("Le mot de passe doit contenir au moins 6 caractères !");
      setIsLoading(false);
      return;
    }
  
    if (formData.password !== formData.confirmPassword) {
      alert("Les mots de passe ne correspondent pas !");
      setIsLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Les mots de passe ne correspondent pas !");
      setIsLoading(false);
      return;
    }

    if (formData.pin.length !== 4) {
      alert("Le code PIN doit contenir exactement 4 chiffres !");
      setIsLoading(false);
      return;
    }

    try {
      console.log("Tentative d'inscription avec :", formData);
 
      // Hacher le code PIN avant de le stocker
      const hashedPin = await bcrypt.hash(formData.pin, 10);

      // Création de l'utilisateur avec Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // Stockage des infos utilisateur dans Firestore
      await setDoc(doc(db, "users", user.uid), {
        user_id: user.uid,
        email: formData.email,
        firstname: formData.firstName,
        lastname: formData.lastName,
        birthdate: formData.birthDate,
        type: "buyer",  // Par défaut, acheteur
        pin : hashedPin,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      });

      alert("Compte créé avec succès !");
      setIsLoading(false);
      navigate('/');
    } catch (error) {
      console.error("Erreur lors de l'inscription :", error);
      alert("Une erreur est survenue.");
      setIsLoading(false);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          /* CSS personnalisé pour le thème marron/noir */
          .signup-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #2C1810 0%, #1A0F0A 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          
          .signup-header {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border-bottom: 1px solid rgba(139, 69, 19, 0.1) !important;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1) !important;
          }
          
          .back-button {
            background: none !important;
            border: none !important;
            color: #8B4513 !important;
            padding: 8px !important;
            border-radius: 8px !important;
            transition: all 0.2s ease;
          }
          
          .back-button:hover {
            background: rgba(139, 69, 19, 0.1) !important;
            transform: translateX(-2px);
          }
          
          .header-title {
            font-size: 24px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin: 0 !important;
          }
          
          .signup-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            box-shadow: 0 32px 64px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) !important;
            border-radius: 24px !important;
            max-width: 500px;
            margin: 20px auto !important;
          }
          
          .form-label-custom {
            font-size: 14px !important;
            font-weight: 600 !important;
            color: #2C1810 !important;
            letter-spacing: 0.01em;
            margin-bottom: 8px !important;
          }
          
          .form-control-custom {
            padding: 16px 16px 16px 48px !important;
            border: 2px solid #E5E5E5 !important;
            border-radius: 12px !important;
            font-size: 16px !important;
            background: #FAFAFA !important;
            color: #2C1810 !important;
            font-weight: 400;
            transition: all 0.3s ease !important;
          }
          
          .form-control-custom:focus {
            border-color: #8B4513 !important;
            background: #FFF !important;
            box-shadow: 0 0 0 4px rgba(139, 69, 19, 0.1) !important;
          }
          
          .form-control-no-icon {
            padding: 16px !important;
          }
          
          .form-control-with-button {
            padding-right: 56px !important;
          }
          
          .input-icon {
            position: absolute;
            left: 16px;
            top: 50%;
            transform: translateY(-50%);
            color: #8B4513;
            width: 20px;
            height: 20px;
            z-index: 2;
          }
          
          .password-toggle-group {
            position: relative;
          }
          
          .password-toggle-btn {
            position: absolute;
            right: 16px;
            top: 50%;
            transform: translateY(-50%);
            background: none !important;
            border: none !important;
            color: #8B4513;
            padding: 4px;
            border-radius: 4px;
            transition: all 0.2s ease;
          }
          
          .password-toggle-btn:hover {
            background: rgba(139, 69, 19, 0.1) !important;
          }
          
          .btn-signup {
            padding: 16px !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            font-size: 16px !important;
            font-weight: 600 !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3) !important;
            transition: all 0.3s ease !important;
            color: white !important;
          }
          
          .btn-signup:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 6px 24px rgba(139, 69, 19, 0.4) !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
          }
          
          .btn-signup:disabled {
            background: linear-gradient(135deg, #A0A0A0 0%, #808080 100%) !important;
            cursor: not-allowed !important;
          }
          
          .spinner {
            width: 20px;
            height: 20px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-top: 2px solid white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-right: 8px;
          }
          
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          .row > .col-md-6 {
            padding-left: 8px;
            padding-right: 8px;
          }
          
          .row {
            margin-left: -8px;
            margin-right: -8px;
          }
        `
      }} />

      <div className="signup-container">
        {/* Header */}
        <div className="signup-header p-3 d-flex align-items-center">
          <button className="back-button me-3" onClick={() => navigate(-1)}>
            <ChevronLeft size={24} />
          </button>
          <h1 className="header-title">Créer un compte</h1>
        </div>

        {/* Formulaire */}
        <div className="signup-card p-5">
          <form onSubmit={handleSignup}>
            
            {/* Prénom et Nom sur la même ligne */}
            <div className="row mb-4">
              <div className="col-md-6">
                <label className="form-label form-label-custom">Prénom</label>
                <div className="position-relative">
                  <User className="input-icon" />
                  <input 
                    type="text" 
                    className="form-control form-control-custom" 
                    value={formData.firstName} 
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} 
                    placeholder="Votre prénom"
                    required 
                  />
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label form-label-custom">Nom</label>
                <div className="position-relative">
                  <User className="input-icon" />
                  <input 
                    type="text" 
                    className="form-control form-control-custom" 
                    value={formData.lastName} 
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} 
                    placeholder="Votre nom"
                    required 
                  />
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="form-label form-label-custom">Adresse e-mail</label>
              <div className="position-relative">
                <Mail className="input-icon" />
                <input 
                  type="email" 
                  className="form-control form-control-custom" 
                  value={formData.email} 
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
                  placeholder="votre@email.com"
                  required 
                />
              </div>
            </div>

            {/* Date de naissance */}
            <div className="mb-4">
              <label className="form-label form-label-custom">Date de naissance</label>
              <div className="position-relative">
                <Calendar className="input-icon" />
                <input 
                  type="date" 
                  className="form-control form-control-custom" 
                  value={formData.birthDate} 
                  onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })} 
                  required 
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div className="mb-4">
              <label className="form-label form-label-custom">Code secret</label>
              <div className="position-relative password-toggle-group">
                <Lock className="input-icon" />
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  className="form-control form-control-custom form-control-with-button" 
                  value={formData.password} 
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
                  placeholder="••••••••"
                  required 
                />
                <button 
                  type="button" 
                  className="password-toggle-btn" 
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Confirmation mot de passe */}
            <div className="mb-4">
              <label className="form-label form-label-custom">Confirmer le code secret</label>
              <div className="position-relative">
                <Lock className="input-icon" />
                <input 
                  type="password" 
                  className="form-control form-control-custom" 
                  value={formData.confirmPassword} 
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} 
                  placeholder="••••••••"
                  required 
                />
              </div>
            </div>

            {/* Code PIN */}
            <div className="mb-5">
              <label className="form-label form-label-custom">Code PIN (4 chiffres)</label>
              <div className="position-relative">
                <Shield className="input-icon" />
                <input 
                  type="password" 
                  className="form-control form-control-custom" 
                  value={formData.pin} 
                  onChange={(e) => setFormData({ ...formData, pin: e.target.value })} 
                  placeholder="••••"
                  maxLength={4} 
                  required  
                />
              </div>
            </div>

            {/* Bouton d'inscription */}
            <button 
              type="submit" 
              className="btn btn-signup w-100 d-flex align-items-center justify-content-center" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  Chargement...
                </>
              ) : (
                "S'inscrire"
              )}
            </button>

          </form>
        </div>
      </div>
    </>
  );
};

export default SignupScreen;