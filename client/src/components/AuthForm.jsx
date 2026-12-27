import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../services/api.js';

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const auth = useAuth();
  const { state } = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = (name) => ({ name, required: true, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { name, email, password } = form;
      await (isRegister ? auth.register({ name, email, password }) : auth.login({ email, password }));
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <section className="auth-side">
        <div className="brand"><CheckSquare size={26} /> TaskFlow</div>
        <h2>See what needs doing, and what is due next.</h2>
      </section>
      <main>
        <form onSubmit={submit}>
          <h1>{isRegister ? 'Create your account' : 'Log in'}</h1>
          {error && <p className="form-error" role="alert">{error}</p>}
          {isRegister && <label>Name<input {...bind('name')} autoComplete="name" minLength={2} maxLength={60} /></label>}
          <label>Email<input type="email" {...bind('email')} autoComplete="email" /></label>
          <label>Password<input type="password" {...bind('password')} autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 8 : undefined} /></label>
          {isRegister && <small>At least 8 characters, with a letter and a number.</small>}
          <button className="btn primary" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
          <p>
            {isRegister ? 'Already registered? ' : 'New to TaskFlow? '}
            <Link to={isRegister ? '/login' : '/register'} state={state}>{isRegister ? 'Log in' : 'Create an account'}</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
