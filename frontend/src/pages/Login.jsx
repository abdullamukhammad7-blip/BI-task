import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import useAuthStore from '../stores/authStore.js';
import useTranslation from '../i18n/useTranslation.js';

export default function Login() {
  const [loginInput, setLoginInput] = useState('manager@demo.com');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const login = useAuthStore((state) => state.login);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const { t, language, setLanguage } = useTranslation();

  if (token) {
    if (user?.role === 'superadmin') {
      return <Navigate to="/superadmin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(loginInput, password);
      const currentUser = useAuthStore.getState().user;
      if (currentUser?.role === 'superadmin') {
        navigate('/superadmin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err?.response?.data?.error || 'Login failed';
      if (msg === 'Your company stopped by BI task company') {
        setError(t('errors.companyStopped'));
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 relative">
      <div className="absolute top-6 right-6 flex items-center gap-2 text-sm font-medium">
        <button
          onClick={() => setLanguage('ru')}
          className={`${language === 'ru' ? 'text-brand-primary' : 'text-slate-400 hover:text-slate-600'}`}
        >
          RU
        </button>
        <span className="text-slate-300">|</span>
        <button
          onClick={() => setLanguage('uz')}
          className={`${language === 'uz' ? 'text-brand-primary' : 'text-slate-400 hover:text-slate-600'}`}
        >
          UZ
        </button>
      </div>
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white shadow-lg rounded-lg p-8 space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-800">BI TASK</h1>
          <p className="text-sm text-slate-500">{t('login.subtitle')}</p>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">{t('login.emailOrPhone')}</label>
          <input
            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 focus:border-brand-secondary focus:outline-none"
            value={loginInput}
            onChange={(e) => setLoginInput(e.target.value)}
            type="text"
            placeholder="you@company.com or +998..."
            required
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600">{t('login.password')}</label>
          <input
            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 focus:border-brand-secondary focus:outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="••••••••"
            required
          />
        </div>
        {error && <p className="text-sm text-rose-500">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-primary text-white py-2 rounded-md font-semibold hover:bg-green-600 disabled:opacity-60"
        >
          {loading ? t('login.signingIn') : t('login.signIn')}
        </button>
      </form>
    </div>
  );
}
