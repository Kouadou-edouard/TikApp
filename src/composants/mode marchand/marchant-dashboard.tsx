import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { 
  TrendingUp, 
  Users, 
  CalendarCheck, 
  DollarSign,
  ArrowUp,
  ArrowDown,
  Clock,
  QrCode,
  Calendar
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

const MerchantDashboard = () => {
  const navigate = useNavigate();

  const handleManageEvents = () => {
    navigate('/events');
  };

  const handleQRScanner = () => {
    navigate('/scanner');
  };
  
  const [timeRange, setTimeRange] = useState('7j');

  // Données d'exemple pour les graphiques
  const salesData = [
    { date: '2025-01-07', ventes: 2400, tickets: 120 },
    { date: '2025-01-08', ventes: 1398, tickets: 80 },
    { date: '2025-01-09', ventes: 9800, tickets: 250 },
    { date: '2025-01-10', ventes: 3908, tickets: 160 },
    { date: '2025-01-11', ventes: 4800, tickets: 190 },
    { date: '2025-01-12', ventes: 3800, tickets: 170 },
    { date: '2025-01-13', ventes: 4300, tickets: 185 }
  ];

  // Données des statistiques
  const stats = {
    soldeDisponible: 15780.50,
    ventesTotales: 30900,
    ticketsVendus: 1155,
    tauxRemplissage: 85,
    evolution: {
      ventes: 12.5,
      tickets: 8.3
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend = null, subtitle = null }: { 
    title: string; 
    value: string | number; 
    icon: React.ElementType; 
    trend?: number | null; 
    subtitle?: string | null; 
  }) => (
    <div className="stat-card">
      <div className="stat-card-header">
        <div className="stat-icon-wrapper">
          <Icon size={24} />
        </div>
        {trend !== null && (
          <div className={clsx('stat-trend', trend > 0 ? 'trend-positive' : 'trend-negative')}>
            {trend > 0 ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <h6 className="stat-title">{title}</h6>
      <h4 className="stat-value">{typeof value === 'number' ? value.toLocaleString('fr-FR') : value}</h4>
      {subtitle && <p className="stat-subtitle">{subtitle}</p>}
    </div>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .dashboard-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #FAF7F0 0%, #F5F1E8 100%);
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            padding: 24px 0;
          }
          
          .dashboard-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 32px;
            flex-wrap: wrap;
            gap: 16px;
          }
          
          .dashboard-title {
            font-size: 32px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            margin: 0 !important;
          }
          
          .dashboard-actions {
            display: flex;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
          }
          
          .profile-button-dashboard {
            width: 48px !important;
            height: 48px !important;
            background: rgba(255, 255, 255, 0.9) !important;
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 16px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            transition: all 0.3s ease !important;
            padding: 0 !important;
          }
          
          .profile-button-dashboard:hover {
            background: rgba(255, 255, 255, 1) !important;
            box-shadow: 0 4px 20px rgba(139, 69, 19, 0.15) !important;
            transform: translateY(-2px);
          }
          
          .profile-button-dashboard svg {
            color: #8B4513 !important;
          }
          
          .manage-events-button {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 12px 24px !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            color: white !important;
            box-shadow: 0 4px 16px rgba(139, 69, 19, 0.3) !important;
            transition: all 0.3s ease !important;
          }
          
          .manage-events-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 24px rgba(139, 69, 19, 0.4) !important;
          }
          
          .scanner-button {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%) !important;
            border: none !important;
            border-radius: 12px !important;
            padding: 12px 20px !important;
            font-weight: 600 !important;
            font-size: 15px !important;
            color: white !important;
            box-shadow: 0 4px 16px rgba(16, 185, 129, 0.3) !important;
            transition: all 0.3s ease !important;
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
          }
          
          .scanner-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 24px rgba(16, 185, 129, 0.4) !important;
          }
          
          .time-range-group {
            display: flex;
            background: rgba(255, 255, 255, 0.9);
            border-radius: 12px;
            overflow: hidden;
            border: 1px solid rgba(139, 69, 19, 0.1);
          }
          
          .time-range-button {
            background: transparent !important;
            border: none !important;
            padding: 10px 20px !important;
            font-weight: 600 !important;
            font-size: 14px !important;
            color: #8B4513 !important;
            transition: all 0.3s ease !important;
          }
          
          .time-range-button.active {
            background: linear-gradient(135deg, #8B4513 0%, #654321 100%) !important;
            color: white !important;
          }
          
          .time-range-button:hover:not(.active) {
            background: rgba(139, 69, 19, 0.05) !important;
          }
          
          .stat-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            padding: 24px !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            transition: all 0.3s ease;
            height: 100%;
          }
          
          .stat-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 48px rgba(0, 0, 0, 0.12) !important;
          }
          
          .stat-card-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 16px;
          }
          
          .stat-icon-wrapper {
            width: 48px;
            height: 48px;
            background: linear-gradient(135deg, rgba(139, 69, 19, 0.1) 0%, rgba(101, 67, 33, 0.05) 100%);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .stat-icon-wrapper svg {
            color: #8B4513 !important;
          }
          
          .stat-trend {
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 14px;
            font-weight: 600;
            padding: 4px 8px;
            border-radius: 8px;
          }
          
          .trend-positive {
            color: #10B981 !important;
            background: rgba(16, 185, 129, 0.1);
          }
          
          .trend-negative {
            color: #EF4444 !important;
            background: rgba(239, 68, 68, 0.1);
          }
          
          .stat-title {
            font-size: 14px !important;
            font-weight: 500 !important;
            color: #8B7355 !important;
            margin-bottom: 8px !important;
          }
          
          .stat-value {
            font-size: 28px !important;
            font-weight: 800 !important;
            color: #2C1810 !important;
            margin: 0 !important;
          }
          
          .stat-subtitle {
            font-size: 13px;
            color: #9CA3AF;
            margin: 8px 0 0 0;
          }
          
          .chart-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            padding: 24px !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
          }
          
          .chart-title {
            font-size: 20px !important;
            font-weight: 700 !important;
            color: #2C1810 !important;
            margin-bottom: 24px !important;
          }
          
          .transactions-card {
            background: rgba(255, 255, 255, 0.95) !important;
            backdrop-filter: blur(20px);
            border: 1px solid rgba(139, 69, 19, 0.1) !important;
            border-radius: 20px !important;
            padding: 24px !important;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
            margin-top: 24px;
          }
          
          .transactions-table {
            width: 100%;
            margin: 0;
          }
          
          .transactions-table thead th {
            font-size: 14px;
            font-weight: 600;
            color: #8B7355;
            border-bottom: 2px solid rgba(139, 69, 19, 0.1);
            padding: 12px;
            text-align: left;
          }
          
          .transactions-table tbody td {
            font-size: 15px;
            color: #4B5563;
            border-bottom: 1px solid rgba(139, 69, 19, 0.05);
            padding: 16px 12px;
            vertical-align: middle;
          }
          
          .transactions-table tbody tr:hover {
            background: rgba(139, 69, 19, 0.02);
          }
          
          .transaction-date {
            display: flex;
            align-items: center;
            gap: 8px;
            font-weight: 500;
          }
          
          .transaction-date svg {
            color: #8B7355 !important;
          }
          
          .status-badge-completed {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: white;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 600;
            border: none;
          }
          
          .status-badge-pending {
            background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%);
            color: white;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 600;
            border: none;
          }
        `
      }} />

      <div className="dashboard-container">
        <div className="container">
          {/* En-tête */}
          <div className="dashboard-header">
            <h2 className="dashboard-title">Tableau de bord</h2>
            <div className="dashboard-actions">
              <button 
                className="profile-button-dashboard"
                onClick={() => navigate('/profil')}
              >
                <Users size={20} />
              </button>
              <button 
                className="manage-events-button" 
                onClick={handleManageEvents}
              >
                <Calendar size={18} className="me-2" />
                Gérer mes évènements
              </button>
              <button 
                className="scanner-button"
                onClick={handleQRScanner}
              >
                <QrCode size={18} />
                Scanner QR Code
              </button>
              <div className="time-range-group">
                {['7j', '30j', '90j'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={clsx('time-range-button', timeRange === range && 'active')}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Statistiques principales */}
          <div className="row g-4 mb-4">
            <div className="col-md-3">
              <StatCard
                title="Solde disponible"
                value={`${stats.soldeDisponible.toLocaleString('fr-FR')} €`}
                icon={DollarSign}
                subtitle="Disponible pour le retrait"
              />
            </div>
            <div className="col-md-3">
              <StatCard
                title="Ventes totales"
                value={`${stats.ventesTotales.toLocaleString('fr-FR')} €`}
                icon={TrendingUp}
                trend={stats.evolution.ventes}
              />
            </div>
            <div className="col-md-3">
              <StatCard
                title="Tickets vendus"
                value={stats.ticketsVendus}
                icon={Users}
                trend={stats.evolution.tickets}
              />
            </div>
            <div className="col-md-3">
              <StatCard
                title="Taux de remplissage"
                value={`${stats.tauxRemplissage}%`}
                icon={CalendarCheck}
              />
            </div>
          </div>

          {/* Graphiques */}
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="chart-card">
                <h5 className="chart-title">Évolution des ventes</h5>
                <div style={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 69, 19, 0.1)" />
                      <XAxis dataKey="date" stroke="#8B7355" style={{ fontSize: '12px' }} />
                      <YAxis stroke="#8B7355" style={{ fontSize: '12px' }} />
                      <Tooltip 
                        contentStyle={{ 
                          background: 'rgba(255, 255, 255, 0.95)', 
                          border: '1px solid rgba(139, 69, 19, 0.2)',
                          borderRadius: '12px',
                          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
                        }} 
                      />
                      <Line type="monotone" dataKey="ventes" stroke="#8B4513" strokeWidth={3} dot={{ fill: '#8B4513', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="chart-card">
                <h5 className="chart-title">Tickets vendus</h5>
                <div style={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 69, 19, 0.1)" />
                      <XAxis dataKey="date" stroke="#8B7355" style={{ fontSize: '12px' }} />
                      <YAxis stroke="#8B7355" style={{ fontSize: '12px' }} />
                      <Tooltip 
                        contentStyle={{ 
                          background: 'rgba(255, 255, 255, 0.95)', 
                          border: '1px solid rgba(139, 69, 19, 0.2)',
                          borderRadius: '12px',
                          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
                        }} 
                      />
                      <Bar dataKey="tickets" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                      <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8B4513" />
                          <stop offset="100%" stopColor="#654321" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Dernières transactions */}
          <div className="transactions-card">
            <h5 className="chart-title">Dernières transactions</h5>
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Événement</th>
                  <th>Montant</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {[ 
                  { date: '13/01/2025 15:30', event: 'Concert Jazz', amount: 45, status: 'Complété' },
                  { date: '13/01/2025 14:15', event: 'Festival d\'été', amount: 85, status: 'En attente' },
                  { date: '13/01/2025 12:00', event: 'Théâtre', amount: 65, status: 'Complété' },
                ].map((transaction, idx) => (
                  <tr key={idx}>
                    <td>
                      <div className="transaction-date">
                        <Clock size={16} />
                        {transaction.date}
                      </div>
                    </td>
                    <td>{transaction.event}</td>
                    <td style={{ fontWeight: 600, color: '#2C1810' }}>{transaction.amount} €</td>
                    <td>
                      <span className={transaction.status === 'Complété' ? 'status-badge-completed' : 'status-badge-pending'}>
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default MerchantDashboard;