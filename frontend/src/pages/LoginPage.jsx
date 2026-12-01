import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../apiClient';
import { useAuth } from '../AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@ghostaudit.ai');
  const [password, setPassword] = useState('ghostaudit123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login(email, password);
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left panel is pure CSS ::before pseudo-element with the photo */}

      {/* Right panel — form */}
      <div className="login-card fade-in-up">
        <div className="login-logo">
          <h1>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#006b5b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>
            </svg>
            GhostAudit
          </h1>
          <p>AI Fraud Pattern & Compliance Risk Triage</p>
        </div>

        <div style={{ marginBottom: 28 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.5rem', fontWeight: 700, color: '#111827', marginBottom: 6 }}>
            Welcome back
          </h2>
          <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            Sign in to access your compliance dashboard
          </p>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="you@company.com"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </div>
          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary w-full btn-lg"
            style={{ borderRadius: '12px', justifyContent: 'center', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? <><span className="spinner spinner-sm" /> Authenticating...</> : 'Sign In →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.78rem', color: '#9ca3af', lineHeight: 1.6 }}>
          Demo credentials:<br/>
          <strong style={{ color: '#4b5563' }}>admin@ghostaudit.ai</strong> / <strong style={{ color: '#4b5563' }}>ghostaudit123</strong>
        </p>
      </div>
    </div>
  );
}
