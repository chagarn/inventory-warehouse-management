import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return <main className="login-screen">
    <section className="login-panel">
      <div className="login-brand"><span className="brand-mark">W</span><span>WAREHOUSE<span className="brand-sub">MANAGEMENT</span></span></div>
      <div className="login-heading"><span className="eyebrow">INVENTORY CONTROL</span><h1>Welcome back</h1><p>Sign in to manage your warehouse operations.</p></div>
      <form onSubmit={handleSubmit} className="login-form">
        <label htmlFor="username">Username</label>
        <input id="username" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter your username" required />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required />
        {error && <div className="form-error" role="alert">{error}</div>}
        <button className="primary-button login-submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} <span>→</span></button>
      </form>
      <p className="login-footnote">Inventory &amp; Warehouse Management System</p>
    </section>
    <aside className="login-aside"><div className="aside-grid"></div><div className="aside-copy"><span className="eyebrow light">SMART STOCK MANAGEMENT</span><h2>Everything in its place.</h2><p>Keep your products, stock levels and warehouse activity organized in one workspace.</p></div><div className="aside-bottom">INVENTORY PLATFORM <span>•</span> 01</div></aside>
  </main>;
}
