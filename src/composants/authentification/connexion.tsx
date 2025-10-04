import { useState } from 'react';
import { Eye, EyeOff, ArrowRight, Mail, Lock } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // ✅ Stockage dans localStorage au lieu de sessionStorage
      localStorage.setItem("user_uid", user.uid);
      navigate('/secret-code');
    } catch (error: any) {
      setError("Échec de la connexion. Vérifiez vos informations.");
    }

    setIsLoading(false);
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          /* CSS personnalisé pour le thème marron/noir */
          .login-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #2C1810 0%, #1A0F0A 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          
          .login-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            box-shadow: 0 32px 64px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) !important;
            border-radius: 24px !important;
            max-width: 420px;
          }
          
          .tikapp-logo {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%);
            border-radius: 20px;
            box-shadow: 0 8px 32px rgba(139, 69, 19, 0.3);
          }
          
          .logo-text {
            font-size: 32px;
            font-weight: 700;
            color: white;
            font-family: 'SF Pro Display', -apple-system, sans-serif;
          }
          
          .welcome-title {
            font-size: 28px;
            font-weight: 700;
            color: #2C1810 !important;
            letter-spacing: -0.02em;
          }
          
          .welcome-subtitle {
            font-size: 16px;
            color: #8B4513 !important;
            font-weight: 400;
          }
          
          .form-label-custom {
            font-size: 14px !important;
            font-weight: 600 !important;
            color: #2C1810 !important;
            letter-spacing: 0.01em;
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
          
          .form-control-password {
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
          
          .password-toggle {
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
          
          .password-toggle:hover {
            background: rgba(139, 69, 19, 0.1) !important;
          }
          
          .forgot-password {
            font-size: 14px;
            color: #8B4513 !important;
            text-decoration: none !important;
            font-weight: 500;
            transition: all 0.2s ease;
          }
          
          .forgot-password:hover {
            color: #654321 !important;
            text-decoration: underline !important;
          }
          
          .btn-login {
            padding: 16px !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            font-size: 16px !important;
            font-weight: 600 !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3) !important;
            transition: all 0.3s ease !important;
          }
          
          .btn-login:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 6px 24px rgba(139, 69, 19, 0.4) !important;
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
          }
          
          .btn-login:disabled {
            background: linear-gradient(135deg, #A0A0A0 0%, #808080 100%) !important;
            cursor: not-allowed !important;
          }
          
          .signup-link {
            background: none !important;
            border: none !important;
            color: #8B4513 !important;
            font-size: 14px !important;
            font-weight: 600 !important;
            text-decoration: none !important;
            transition: all 0.2s ease;
            padding: 0 !important;
          }
          
          .signup-link:hover {
            color: #654321 !important;
            text-decoration: underline !important;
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
          
          .alert-custom {
            background: linear-gradient(135deg, #FEE2E2 0%, #FECACA 100%) !important;
            border: 1px solid #F87171 !important;
            border-radius: 12px !important;
            color: #B91C1C !important;
            font-size: 14px !important;
            font-weight: 500;
          }
        `
      }} />

      <div className="login-container d-flex justify-content-center align-items-center p-3">
        <div className="login-card bg-white p-5 w-100">
          
          {/* Header avec logo */}
          <div className="text-center mb-5">
            <div className="tikapp-logo mx-auto mb-4 d-flex align-items-center justify-content-center">
              <span className="logo-text">T</span>
            </div>
            
            <h1 className="welcome-title mb-2">Bienvenue sur TIKAPP</h1>
            <p className="welcome-subtitle mb-0">Connectez-vous pour continuer</p>
          </div>

          {/* Message d'erreur */}
          {error && <div className="alert alert-custom mb-4">{error}</div>}

          {/* Formulaire */}
          <form onSubmit={handleSubmit}>
            {/* Champ Email */}
            <div className="mb-4">
              <label htmlFor="email" className="form-label form-label-custom mb-2">
                Adresse e-mail
              </label>
              <div className="position-relative">
                <Mail className="input-icon" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="votre@email.com"
                  className="form-control form-control-custom"
                  required
                />
              </div>
            </div>

            {/* Champ Mot de passe */}
            <div className="mb-4">
              <label htmlFor="password" className="form-label form-label-custom mb-2">
                Mot de passe
              </label>
              <div className="position-relative">
                <Lock className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="form-control form-control-custom form-control-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle btn"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Mot de passe oublié */}
            <div className="text-end mb-4">
              <a href="#" className="forgot-password">
                Mot de passe oublié ?
              </a>
            </div>

            {/* Bouton de connexion */}
            <button
              type="submit"
              className="btn btn-login text-white w-100 mb-4 d-flex align-items-center justify-content-center"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="spinner"></div>
                  Connexion...
                </>
              ) : (
                <>
                  Se connecter
                  <ArrowRight size={20} className="ms-2" />
                </>
              )}
            </button>

            {/* ✅ Lien pour aller vers l'inscription */}
            <div className="text-center">
              <p className="text-muted mb-0" style={{ fontSize: '14px' }}>
                Pas encore de compte ?{' '}
                <button
                  type="button"
                  className="signup-link btn"
                  onClick={() => navigate('/signup')}
                >
                  S'inscrire
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default LoginScreen;