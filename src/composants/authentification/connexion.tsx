import { useState } from 'react';
import { Eye, EyeOff, ArrowRight, Mail, Lock, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../firebase';
import { sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';
import EcranAuth from '../ui/EcranAuth';
import Champ from '../ui/Champ';
import Bouton from '../ui/Bouton';
import { useNotification } from '../ui/notifications';

const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const notifier = useNotification();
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
      await signInWithEmailAndPassword(auth, formData.email, formData.password);
      navigate('/secret-code');
    } catch {
      setError("Échec de la connexion. Vérifiez vos informations.");
    }

    setIsLoading(false);
  };

  const handleMotDePasseOublie = async () => {
    if (!formData.email) {
      setError("Saisissez d'abord votre adresse e-mail.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, formData.email);
      notifier.succes("Un e-mail de réinitialisation vous a été envoyé.");
    } catch {
      notifier.erreur("Impossible d'envoyer l'e-mail. Vérifiez l'adresse saisie.");
    }
  };

  return (
    <EcranAuth titre="Bon retour !" sousTitre="Connectez-vous pour retrouver vos billets et vos événements.">
      {error && (
        <div key={error} className="mb-5 flex animate-shake items-center gap-2.5 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200" role="alert">
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Champ
          label="Adresse e-mail"
          icone={Mail}
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="vous@exemple.com"
          autoComplete="email"
          required
        />

        <div>
          <Champ
            label="Mot de passe"
            icone={Lock}
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            autoComplete="current-password"
            required
            droite={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="rounded-lg p-2 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />
          <div className="mt-2 text-right">
            <button type="button" onClick={handleMotDePasseOublie} className="text-sm font-semibold text-flame-600 transition hover:text-flame-700">
              Mot de passe oublié ?
            </button>
          </div>
        </div>

        <Bouton
          type="submit"
          taille="lg"
          pleineLargeur
          chargement={isLoading}
          iconeFin={<ArrowRight size={20} className="transition-transform duration-300 group-hover:translate-x-1" />}
          className="group"
        >
          {isLoading ? 'Connexion...' : 'Se connecter'}
        </Bouton>
      </form>

      <p className="mt-8 text-center text-sm text-ink-500">
        Pas encore de compte ?{' '}
        <button type="button" onClick={() => navigate('/signup')} className="font-semibold text-ink-950 underline decoration-flame-400 decoration-2 underline-offset-4 transition hover:text-flame-600">
          Créer un compte
        </button>
      </p>
    </EcranAuth>
  );
};

export default LoginScreen;
