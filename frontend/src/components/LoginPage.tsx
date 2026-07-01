import { useEffect, useState } from 'react';
import axios from 'axios';
import './LoginPage.css';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('freshaudit_token');
    const user = localStorage.getItem('freshaudit_user');
    if (token && user) {
      const currentUser = JSON.parse(user);
      if (currentUser.role === 'CENTRAL_ADMIN') {
        window.location.href = '/admin';
      } else if (currentUser.role === 'HUB_AUDITOR') {
        window.location.href = '/auditor';
      } else {
        window.location.href = '/dashboard';
      }
    }
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, { email, password });
      localStorage.setItem('freshaudit_token', response.data.token);
      localStorage.setItem('freshaudit_user', JSON.stringify(response.data.user));
      if (response.data.user.role === 'CENTRAL_ADMIN') {
        window.location.href = '/admin';
      } else if (response.data.user.role === 'HUB_AUDITOR') {
        window.location.href = '/auditor';
      } else {
        window.location.href = '/dashboard';
      }
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Login failed. Check your email and password.');
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-card-header">
          <span className="brand-pill">FreshAudit</span>
          <h1>Sign in to your dashboard</h1>
          <p>Fast, secure access for administrators and auditors to manage warehouse audits and verify inventory.</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <label className="form-field">
            <span>Email</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              placeholder="you@example.com"
              required
              autoComplete="username"
            />
          </label>

          <label className="form-field">
            <span>Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              placeholder="Enter your password"
              required
              autoComplete="current-password"
            />
          </label>

          <button className="login-button" type="submit">Sign in</button>

          {message && <div className="message-bar">{message}</div>}

          <div className="login-hint">
            <strong>Quick test:</strong> admin@freshaudit.local / Admin123! or auditor@freshaudit.local / Auditor123!
          </div>
        </form>
      </section>
    </main>
  );
}
