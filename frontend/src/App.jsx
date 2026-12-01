import React from 'react';
import { Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import CaseDetailPage from './pages/CaseDetailPage';
import ReportPage from './pages/ReportPage';
import ReadinessChecker from './pages/ReadinessChecker';
import TransactionsPage from './pages/TransactionsPage';
import DataEntryPage from './pages/DataEntryPage';
import VendorRiskPage from './pages/VendorRiskPage';
import NetworkPage from './pages/NetworkPage';
import AnalyticsPage from './pages/AnalyticsPage';
import CopilotPage from './pages/CopilotPage';
import IntelLabPage from './pages/IntelLabPage';

export const ModeContext = React.createContext();

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-state"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

const NAV_ITEMS = [
  { to: '/dashboard',   label: 'Dashboard',         icon: '◈' },
  { to: '/report',      label: 'Audit Report',       icon: '◉' },
  { to: '/transactions',label: 'Transactions',        icon: '⇄' },
  { to: '/vendors',     label: 'Vendors & Risk',      icon: '⬡' },
  { to: '/network',     label: 'Collusion Network',   icon: '⌘' },
  { to: '/analytics',   label: 'Analytics Lab',       icon: '⌁' },
  { to: '/copilot',     label: 'Ask Ledger',          icon: '✦' },
  { to: '/intel',       label: 'Intel Lab',           icon: '◌' },
  { to: '/data-entry',  label: 'Data Entry',          icon: '⊕' },
  { to: '/readiness',   label: 'Compliance Checker',  icon: '◷' },
];

function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { smeMode, setSmeMode } = React.useContext(ModeContext);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-text">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#006b5b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>
            </svg>
            GhostAudit
          </div>
          <div className="logo-sub">AI Compliance Copilot</div>
        </div>

        {/* Navigation */}
        <nav>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span style={{ fontSize: '1rem', lineHeight: 1 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom area */}
        <div style={{ padding: '0 12px 8px' }}>
          <label className="sme-toggle">
            <input type="checkbox" checked={smeMode} onChange={e => setSmeMode(e.target.checked)} style={{ accentColor: '#006b5b' }} />
            SME Simplified
          </label>
        </div>

        <div className="sidebar-footer">
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.email}
          </div>
          <button className="btn btn-ghost btn-sm w-full" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default function App() {
  const [smeMode, setSmeMode] = React.useState(false);
  const [theme] = React.useState('light');

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ModeContext.Provider value={{ smeMode, setSmeMode, theme }}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/"      element={<LandingPage />} />
        <Route path="/dashboard" element={
          <PrivateRoute><Layout><DashboardPage /></Layout></PrivateRoute>
        } />
        <Route path="/cases/:id" element={
          <PrivateRoute><Layout><CaseDetailPage /></Layout></PrivateRoute>
        } />
        <Route path="/transactions" element={
          <PrivateRoute><Layout><TransactionsPage /></Layout></PrivateRoute>
        } />
        <Route path="/vendors" element={
          <PrivateRoute><Layout><VendorRiskPage /></Layout></PrivateRoute>
        } />
        <Route path="/data-entry" element={
          <PrivateRoute><Layout><DataEntryPage /></Layout></PrivateRoute>
        } />
        <Route path="/network" element={
          <PrivateRoute><Layout><NetworkPage /></Layout></PrivateRoute>
        } />
        <Route path="/analytics" element={
          <PrivateRoute><Layout><AnalyticsPage /></Layout></PrivateRoute>
        } />
        <Route path="/copilot" element={
          <PrivateRoute><Layout><CopilotPage /></Layout></PrivateRoute>
        } />
        <Route path="/intel" element={
          <PrivateRoute><Layout><IntelLabPage /></Layout></PrivateRoute>
        } />
        <Route path="/report" element={
          <PrivateRoute><Layout><ReportPage /></Layout></PrivateRoute>
        } />
        <Route path="/readiness" element={
          <PrivateRoute><Layout><ReadinessChecker /></Layout></PrivateRoute>
        } />
      </Routes>
    </ModeContext.Provider>
  );
}
