import React, { useState } from 'react';
import { GoviraLogoMark } from '../components/GoviraLogo';
import { AlertDialog } from '../components/Dialogs';
import { useStore } from '../data/storeContext';

export const LoginPage: React.FC = () => {
  const { login } = useStore();
  const [username, setUsername] = useState('24084EG13sa');
  const [password, setPassword] = useState('123456');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both username and password.');
      return;
    }
    login(username);
  };

  return (
    <div className="lc-login-page">
      {/* Top white branding bar matching 00:00 reference */}
      <div className="lc-login-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <GoviraLogoMark size={38} />
          <span style={{ fontSize: 28, fontWeight: 500, color: '#0967b2', letterSpacing: -0.3 }}>
            Govira Liquor Counter
          </span>
        </div>
        <span style={{ fontSize: 12, color: '#6b7280' }}>Govira Technologies — Local Counter Edition</span>
      </div>

      {/* Stylized warm backlit liquor shelf backdrop (original CSS art, no copied assets) */}
      <div className="lc-login-shelf-decor" aria-hidden="true">
        <div style={{
          position: 'absolute', left: '6%', top: '12%', width: 62, height: 220, borderRadius: '18px 18px 4px 4px',
          background: 'linear-gradient(180deg, rgba(255,155,40,0.9), rgba(180,82,12,0.85))', filter: 'blur(3px)',
        }} />
        <div style={{
          position: 'absolute', left: '16%', top: '8%', width: 66, height: 245, borderRadius: '18px 18px 4px 4px',
          background: 'linear-gradient(180deg, rgba(255,175,55,0.88), rgba(170,75,10,0.8))', filter: 'blur(3px)',
        }} />
        <div style={{
          position: 'absolute', left: '28%', top: '14%', width: 58, height: 215, borderRadius: '18px 18px 4px 4px',
          background: 'linear-gradient(180deg, rgba(245,140,28,0.85), rgba(145,60,12,0.85))', filter: 'blur(3px)',
        }} />
        <div style={{
          position: 'absolute', left: '54%', top: '3%', width: 105, height: 360, borderRadius: '34px 34px 6px 6px',
          background: 'linear-gradient(180deg, #2b0f0a 0%, #0d0604 100%)', boxShadow: 'inset 8px 0 18px rgba(255,180,90,0.2)',
        }} />
        <div style={{
          position: 'absolute', left: '67%', top: '0%', width: 112, height: 390, borderRadius: '34px 34px 6px 6px',
          background: 'linear-gradient(180deg, #5a3412 0%, #120804 75%)', boxShadow: 'inset 8px 0 22px rgba(255,210,120,0.25)',
        }} />
        <div style={{
          position: 'absolute', left: '89%', top: '5%', width: 115, height: 420, borderRadius: '34px 34px 6px 6px',
          background: 'linear-gradient(180deg, #2a1809 0%, #090503 85%)',
        }} />
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: '42%',
          background: 'linear-gradient(180deg, rgba(38,20,9,0.75) 0%, #170b04 100%)',
          transform: 'skewY(-7deg)', transformOrigin: 'bottom right',
        }} />
      </div>

      {/* Right dark translucent login card */}
      <form className="lc-login-overlay" onSubmit={handleSubmit}>
        <label className="lc-login-field-label" htmlFor="lc-username">
          USERNAME
        </label>
        <input
          id="lc-username"
          className="lc-login-input"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
        />

        <label className="lc-login-field-label" htmlFor="lc-password">
          PASSWORD
        </label>
        <input
          id="lc-password"
          className="lc-login-input pw"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button type="submit" className="lc-login-btn">
          LOGIN
        </button>

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#e5e7eb',
              fontSize: 12,
              textDecoration: 'underline',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            FORGOT PASSWORD
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => { setUsername('24084EG13sa'); login('24084EG13sa', 'outlet'); }}
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#dbeafe',
                fontSize: 10.5,
                borderRadius: 3,
                padding: '3px 7px',
                cursor: 'pointer',
              }}
            >
              Outlet Demo
            </button>
            <button
              type="button"
              onClick={() => { setUsername('KUNTHAKAL'); login('KUNTHAKAL', 'syndicate'); }}
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#dbeafe',
                fontSize: 10.5,
                borderRadius: 3,
                padding: '3px 7px',
                cursor: 'pointer',
              }}
            >
              Syndicate Demo
            </button>
          </div>
        </div>
      </form>

      <AlertDialog
        open={Boolean(errorMsg)}
        message={errorMsg ?? ''}
        onOk={() => setErrorMsg(null)}
      />
      <AlertDialog
        open={forgotOpen}
        message="Local Demo Account: Use username 24084EG13sa (Outlet: Janapriya Wines) or KUNTHAKAL (Syndicate) with any password."
        onOk={() => setForgotOpen(false)}
      />
    </div>
  );
};
