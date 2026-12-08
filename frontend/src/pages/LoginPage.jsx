import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';

const homeFor = (role) => (role === 'agent' ? '/agent' : '/my-parcels');

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to={homeFor(role)} replace />;

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.errors?.join(', ') || data.message);
      }
      const session = await login(form.email, form.password);
      navigate(homeFor(session.role));
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === 'register';

  return (
    <div className="auth-wrap">
      <div className="auth-shell">
      <aside className="auth-hero">
        <div>
          <h2>Ship it today.<br /><span>Track it live.</span></h2>
          <p>Book parcels from your nearest hub and follow every step until they reach the door.</p>
        </div>
        <ul className="hero-steps">
          <li><b>01</b> Pick a hub and destination</li>
          <li><b>02</b> See your charge instantly</li>
          <li><b>03</b> Track status in real time</li>
        </ul>
      </aside>

      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>{isRegister ? 'Create account' : 'Welcome back'}</h1>
        <p className="sub">{isRegister ? 'Book and track parcels in minutes.' : 'Sign in to book and track your parcels.'}</p>

        {error && <div className="msg msg-error">{error}</div>}

        {isRegister && (
          <>
            <div className="field">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" value={form.name} onChange={update} required />
            </div>
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" value={form.phone} onChange={update} />
            </div>
          </>
        )}

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={update} required />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={update} required />
        </div>

        <button className="btn" disabled={loading}>
          {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </button>

        <p className="switch">
          {isRegister ? 'Already have an account? ' : 'New to SwiftParcel? '}
          <button type="button" className="link-btn" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError(''); }}>
            {isRegister ? 'Sign in' : 'Create one'}
          </button>
        </p>
      </form>
      </div>
    </div>
  );
}
