import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthProvider.jsx';

export function LoginPage() {
  const { session, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const { error: authError } = await signIn(email, password);
    if (authError) setError(authError.message);
    setBusy(false);
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-brand">
          <img src="/assets/Clorox-logo.png" alt="Clorox" className="login-logo" />
          <div>
            <p className="login-eyebrow">Enterprise access</p>
            <h1>Procurement Portal</h1>
            <p className="login-subtitle">Sign in to the Clorox procurement workspace.</p>
          </div>
        </div>

        <div className="login-fields">
          <label className="control-group">
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required autoComplete="username" />
          </label>
          <label className="control-group">
            Password
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required autoComplete="current-password" />
          </label>
        </div>

        {error ? <div className="error-banner login-error">{error}</div> : null}

        <button className="primary-button login-submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
