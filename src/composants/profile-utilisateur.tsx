import React, { useState, useEffect } from "react";
import {
  User,
  Settings,
  HelpCircle,
  Mail,
  Phone,
  Store,
  RefreshCw,
  LogOut,
  Ticket
} from "lucide-react";
import classNames from "classnames";
import "bootstrap/dist/css/bootstrap.min.css";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from "firebase/auth";

const ProfilePreview: React.FC = () => {
  const [activeSection, setActiveSection] = useState("profil");
  const [userInfo, setUserInfo] = useState<{ firstName: string; lastName: string; email: string; currentMode?: string; phone?: string } | null>(null);
  const navigate = useNavigate();

  useEffect(() => { 
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        console.log("Utilisateur authentifié :", user.uid);
  
        const userDocRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userDocRef);
  
        if (userSnap.exists()) {
          console.log("Données récupérées depuis Firestore :", userSnap.data());
          const userData = userSnap.data();
  
          setUserInfo({
            firstName: userData.firstname || "Prénom inconnu",
            lastName: userData.lastname || "Nom inconnu",
            email: userData.email || user.email,
            currentMode: userData.type || "client",
            phone: userData.phone || "Numéro inconnu",
          });
          
        } else {
          console.log("Aucun document trouvé pour cet utilisateur.");
        }
      } else {
        console.log("Aucun utilisateur authentifié.");
      }
    });
  
    return () => unsubscribe();
  }, []);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [secretCodeForm, setSecretCodeForm] = useState({
    currentSecretCode: "",
    newSecretCode: "",
    confirmSecretCode: "",
  });

  const [formErrors, setFormErrors] = useState({
    password: "",
    secretCode: "",
  });

  const handleModeSwitch = () => {
    navigate('/welcome');
    alert("Navigation vers l'écran de sélection de mode");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, formType: "password" | "secret") => {
    const { name, value } = e.target;
    if (formType === "password") {
      setPasswordForm((prev) => ({ ...prev, [name]: value }));
    } else {
      setSecretCodeForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const validateForm = (formType: "password" | "secret") => {
    let errors = { password: "", secretCode: "" };

    if (formType === "password") {
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        errors.password = "Les mots de passe ne correspondent pas";
      }
      if (passwordForm.newPassword.length < 8) {
        errors.password = "Le mot de passe doit contenir au moins 8 caractères";
      }
    } else {
      if (secretCodeForm.newSecretCode !== secretCodeForm.confirmSecretCode) {
        errors.secretCode = "Les codes secrets ne correspondent pas";
      }
      if (secretCodeForm.newSecretCode.length !== 6) {
        errors.secretCode = "Le code secret doit contenir 6 chiffres";
      }
    }

    setFormErrors(errors);
    return Object.values(errors).every((error) => error === "");
  };

  const handleSubmit = (formType: "password" | "secret") => {
    if (validateForm(formType)) {
      alert(
        formType === "password" ? "Mot de passe modifié" : "Code secret modifié"
      );

      if (formType === "password") {
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setSecretCodeForm({ currentSecretCode: "", newSecretCode: "", confirmSecretCode: "" });
      }
    }
  };

  const goToTickets = () => {
    navigate('/tickets');
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      console.log("Utilisateur déconnecté");
      navigate('/');
    } catch (error) {
      console.error("Erreur de déconnexion:", error);
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .profile-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 24px 0;
          }
          
          .profile-tabs {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            padding: 12px !important;
            margin-bottom: 24px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            display: flex;
            gap: 12px;
            justify-content: space-between;
          }
          
          .tab-button {
            flex: 1;
            background: transparent !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 12px 16px !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            color: #8B4513 !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
          }
          
          .tab-button.active {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            color: white !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3) !important;
          }
          
          .tab-button:hover:not(.active) {
            background: rgba(139, 69, 19, 0.05) !important;
          }
          
          .mode-switch-card {
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.1) 0%, rgba(101, 67, 33, 0.05) 100%) !important;
            border: 1px solid rgba(139, 69, 19, 0.15) !important;
            border-radius: 20px !important;
            padding: 24px !important;
            margin-bottom: 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05) !important;
          }
          
          .mode-info h5 {
            font-size: 20px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin-bottom: 4px !important;
          }
          
          .mode-info p {
            font-size: 14px;
            color: #8B7355;
            margin: 0;
          }
          
          .mode-switch-button {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 12px 24px !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            color: white !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3) !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
          }
          
          .mode-switch-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 24px rgba(139, 69, 19, 0.4) !important;
          }
          
          .profile-info-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            padding: 32px !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            margin-bottom: 20px;
          }
          
          .profile-name {
            font-size: 28px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            margin-bottom: 24px !important;
          }
          
          .profile-info-row {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 14px 0;
            font-size: 16px;
            color: #4B5563;
            font-weight: 500;
            border-bottom: 1px solid rgba(139, 69, 19, 0.08);
          }
          
          .profile-info-row:last-of-type {
            border-bottom: none;
          }
          
          .profile-info-icon {
            width: 20px;
            height: 20px;
            color: #8B4513 !important;
            flex-shrink: 0;
          }
          
          .tickets-button {
            width: 100% !important;
            padding: 16px 24px !important;
            background: linear-gradient(135deg, #10B981 0%, #059669 100%) !important;
            border: none !important;
            border-radius: 16px !important;
            font-size: 16px !important;
            font-weight: 700 !important;
            color: white !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 6px 24px rgba(16, 185, 129, 0.3) !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 10px !important;
            margin-top: 24px;
          }
          
          .tickets-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(16, 185, 129, 0.4) !important;
          }
          
          .logout-button {
            width: 100% !important;
            padding: 16px 24px !important;
            background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%) !important;
            border: none !important;
            border-radius: 16px !important;
            font-size: 16px !important;
            font-weight: 700 !important;
            color: white !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 6px 24px rgba(239, 68, 68, 0.3) !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 10px !important;
          }
          
          .logout-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(239, 68, 68, 0.4) !important;
          }
          
          .mode-badge {
            display: inline-block;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 700;
            text-transform: uppercase;
          }
          
          .mode-badge-client {
            background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%);
            color: white;
          }
          
          .mode-badge-merchant {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%);
            color: white;
          }
        `
      }} />

      <div className="profile-container">
        <div className="container">
          {/* Tabs */}
          <div className="profile-tabs">
            {[{ name: "Profil", icon: <User size={20} /> },
              { name: "Paramètres", icon: <Settings size={20} /> },
              { name: "Support", icon: <HelpCircle size={20} /> }].map((item) => (
              <button
                key={item.name}
                className={classNames("tab-button", {
                  "active": activeSection === item.name.toLowerCase(),
                })}
                onClick={() => setActiveSection(item.name.toLowerCase())}
              >
                {item.icon}
                <span>{item.name}</span>
              </button>
            ))}
          </div>

          {/* Mode Switch Card */}
          <div className="mode-switch-card">
            <div className="mode-info">
              <h5>
                Mode actuel : {" "}
                <span className={userInfo?.currentMode === "client" ? "mode-badge mode-badge-client" : "mode-badge mode-badge-merchant"}>
                  {userInfo?.currentMode === "client" ? "Client" : "Marchand"}
                </span>
              </h5>
              <p>Cliquez pour changer de mode</p>
            </div>
            <button className="mode-switch-button" onClick={handleModeSwitch}>
              <RefreshCw size={20} />
              Changer de mode
            </button>
          </div>

          {/* Profile Section */}
          {activeSection === "profil" && (
            <div className="profile-info-card">
              <h4 className="profile-name">{`${userInfo?.firstName} ${userInfo?.lastName}`}</h4>
              
              <div className="profile-info-row">
                <Mail className="profile-info-icon" />
                <span>{userInfo?.email}</span>
              </div>
              
              <div className="profile-info-row">
                <Phone className="profile-info-icon" />
                <span>{userInfo?.phone}</span>
              </div>

              <button className="tickets-button" onClick={goToTickets}>
                <Ticket size={22} />
                Mes Tickets
              </button>
            </div>
          )}

          {/* Logout Button */}
          <button className="logout-button" onClick={handleSignOut}>
            <LogOut size={22} />
            Se déconnecter
          </button>
        </div>
      </div>
    </>
  );
};

export default ProfilePreview;