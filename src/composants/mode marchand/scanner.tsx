import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, History, ArrowLeft, CheckCircle, XCircle, Clock, Ticket as TicketIcon } from 'lucide-react';
import { db } from "../../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  Timestamp,
  addDoc,
} from "firebase/firestore";
import { QrReader } from 'react-qr-reader';
import 'bootstrap/dist/css/bootstrap.min.css';

interface ScanHistoryItem {
  id: string;
  ticketId: string;
  eventId: string;
  timestamp: string;
  status: 'Validé' | 'Non Valide';
}

const QRScanner: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scanner' | 'history'>('scanner');
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const navigate = useNavigate();

  // 🔁 Charger l'historique de scan
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const q = query(collection(db, "scanHistory"));
        const querySnapshot = await getDocs(q);
        const historyData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as ScanHistoryItem[];
        setScanHistory(historyData);
      } catch (error) {
        console.error("Erreur lors du chargement de l'historique :", error);
      }
    };
    fetchHistory();
  }, []);

  const handleBackToDashboard = () => {
    navigate('/dashboard-marchand');
  };

  // 🎯 Vérifier le ticket scanné
  const handleScan = async (result: string | null) => {
    if (result) {
      if (result === scanResult) return;
      setScanResult(result);

      try {
        const q = query(collection(db, "tickets"), where("qrcode", "==", result));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const ticketDoc = querySnapshot.docs[0];
          const ticketData = ticketDoc.data();

          if (ticketData.status === "valid") {
            await updateDoc(doc(db, "tickets", ticketDoc.id), { status: "used" });

            const newHistory: ScanHistoryItem = {
              id: ticketDoc.id,
              ticketId: ticketData.ticket_id,
              eventId: ticketData.event_id,
              timestamp: new Date().toLocaleString(),
              status: 'Validé',
            };

            await addDoc(collection(db, "scanHistory"), {
              ...newHistory,
              timestamp: Timestamp.now(),
            });

            setIsValid(true);
            setScanHistory([newHistory, ...scanHistory]);
          } else {
            setIsValid(false);
          }
        } else {
          setIsValid(false);
        }
      } catch (error) {
        console.error("Erreur lors de la vérification du ticket :", error);
        setIsValid(false);
      }
    }
  };

  const handleError = (err: any) => {
    console.error("Erreur du scanner :", err);
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .scanner-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 24px 0;
          }
          
          .scanner-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
          }
          
          .back-button-scanner {
            background: rgba(255, 255, 255, 0.9) !important;
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 12px !important;
            padding: 12px 20px !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            color: #8B4513 !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
          }
          
          .back-button-scanner:hover {
            background: rgba(255, 255, 255, 1) !important;
            box-shadow: 0 4px 20px rgba(139, 69, 19, 0.15) !important;
            transform: translateX(-2px);
          }
          
          .scanner-tabs {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 16px !important;
            padding: 8px !important;
            margin-bottom: 24px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            display: flex;
            gap: 8px;
          }
          
          .tab-button-scanner {
            flex: 1;
            background: transparent !important;
            border: none !important;
            border-radius: 10px !important;
            padding: 14px 20px !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            color: #8B4513 !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 8px !important;
          }
          
          .tab-button-scanner.active {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            color: white !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3) !important;
          }
          
          .tab-button-scanner:hover:not(.active) {
            background: rgba(139, 69, 19, 0.05) !important;
          }
          
          .scanner-section {
            text-align: center;
          }
          
          .qr-reader-wrapper {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 2px solid rgba(139, 69, 19, 0.15) !important;
            border-radius: 24px !important;
            padding: 16px !important;
            margin: 0 auto 24px;
            max-width: 400px;
            box-shadow: 0 12px 48px rgba(0, 0, 0, 0.1) !important;
            overflow: hidden;
          }
          
          .qr-reader-wrapper video {
            border-radius: 16px !important;
          }
          
          .scan-result {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border-radius: 16px !important;
            padding: 20px 24px !important;
            max-width: 400px;
            margin: 0 auto;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
          }
          
          .scan-result.valid {
            border: 2px solid #10B981 !important;
            background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.05) 100%) !important;
          }
          
          .scan-result.invalid {
            border: 2px solid #EF4444 !important;
            background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.05) 100%) !important;
          }
          
          .scan-result-icon {
            width: 64px;
            height: 64px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 16px;
          }
          
          .scan-result-icon.valid {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            box-shadow: 0 8px 32px rgba(16, 185, 129, 0.3);
          }
          
          .scan-result-icon.invalid {
            background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
            box-shadow: 0 8px 32px rgba(239, 68, 68, 0.3);
          }
          
          .scan-result-text {
            font-size: 20px;
            font-weight: 700;
            margin: 0;
          }
          
          .scan-result-text.valid {
            color: #059669;
          }
          
          .scan-result-text.invalid {
            color: #DC2626;
          }
          
          .history-list {
            max-width: 600px;
            margin: 0 auto;
          }
          
          .history-item {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 16px !important;
            padding: 20px !important;
            margin-bottom: 16px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06) !important;
            transition: all 0.3s ease;
          }
          
          .history-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1) !important;
          }
          
          .history-item-row {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 10px;
            font-size: 15px;
            color: #4B5563;
            font-weight: 500;
          }
          
          .history-item-row:last-child {
            margin-bottom: 0;
          }
          
          .history-item-icon {
            width: 18px;
            height: 18px;
            color: #8B4513 !important;
            flex-shrink: 0;
          }
          
          .history-item-label {
            font-weight: 700;
            color: #2C1810;
          }
          
          .history-status-badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 700;
            margin-top: 12px;
          }
          
          .history-status-badge.valid {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: white;
          }
          
          .history-status-badge.invalid {
            background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
            color: white;
          }
          
          .empty-history {
            text-align: center;
            padding: 80px 20px;
          }
          
          .empty-history-icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.1) 0%, rgba(101, 67, 33, 0.05) 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px;
          }
          
          .empty-history-text {
            font-size: 18px;
            font-weight: 600;
            color: #8B7355;
          }
        `
      }} />

      <div className="scanner-container">
        <div className="container">
          {/* Header */}
          <div className="scanner-header">
            <button className="back-button-scanner" onClick={handleBackToDashboard}>
              <ArrowLeft size={20} />
              Retour au Tableau de bord
            </button>
          </div>

          {/* Tabs */}
          <div className="scanner-tabs">
            <button
              className={`tab-button-scanner ${activeTab === 'scanner' ? 'active' : ''}`}
              onClick={() => setActiveTab('scanner')}
            >
              <Camera size={20} />
              Scanner
            </button>
            <button
              className={`tab-button-scanner ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <History size={20} />
              Historique
            </button>
          </div>

          {/* Scanner Tab */}
          {activeTab === 'scanner' ? (
            <div className="scanner-section">
              <div className="qr-reader-wrapper">
                <QrReader
                  constraints={{ facingMode: 'environment' }}
                  onResult={(result, error) => {
                    if (!!result) {
                      handleScan(result.getText());
                    }
                    if (!!error) {
                      handleError(error);
                    }
                  }}
                  containerStyle={{ width: '100%' }}
                  videoStyle={{ width: '100%' }}
                />
              </div>
              
              {isValid === true && (
                <div className="scan-result valid">
                  <div className="scan-result-icon valid">
                    <CheckCircle size={36} color="white" />
                  </div>
                  <p className="scan-result-text valid">Ticket valide !</p>
                </div>
              )}
              
              {isValid === false && (
                <div className="scan-result invalid">
                  <div className="scan-result-icon invalid">
                    <XCircle size={36} color="white" />
                  </div>
                  <p className="scan-result-text invalid">Ticket non valide ou déjà utilisé</p>
                </div>
              )}
            </div>
          ) : (
            // History Tab
            <div className="history-list">
              {scanHistory.length > 0 ? (
                scanHistory.map((scan) => (
                  <div key={scan.id} className="history-item">
                    <div className="history-item-row">
                      <TicketIcon className="history-item-icon" />
                      <span><span className="history-item-label">Ticket ID:</span> {scan.ticketId}</span>
                    </div>
                    <div className="history-item-row">
                      <Camera className="history-item-icon" />
                      <span><span className="history-item-label">Event ID:</span> {scan.eventId}</span>
                    </div>
                    <div className="history-item-row">
                      <Clock className="history-item-icon" />
                      <span><span className="history-item-label">Date:</span> {scan.timestamp}</span>
                    </div>
                    <div className={`history-status-badge ${scan.status === 'Validé' ? 'valid' : 'invalid'}`}>
                      {scan.status === 'Validé' ? <CheckCircle size={16} /> : <XCircle size={16} />}
                      {scan.status}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-history">
                  <div className="empty-history-icon">
                    <History size={40} color="#8B4513" />
                  </div>
                  <p className="empty-history-text">Aucun historique de scan trouvé</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default QRScanner;