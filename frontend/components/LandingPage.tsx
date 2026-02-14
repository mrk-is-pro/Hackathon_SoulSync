import React, { useState, useEffect } from 'react';
import { SoulSyncAPI } from '../services/api';

interface LandingPageProps {
  onEnter: (user: { id: string; username: string; email: string }) => void;
}

type AuthMode = 'welcome' | 'login' | 'register';

const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  const [mode, setMode] = useState<AuthMode>('welcome');
  const [isEntering, setIsEntering] = useState(false);

  // Register fields
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail]       = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail]       = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: any) => { e.preventDefault(); setDeferredPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!regUsername.trim() || !regEmail.trim() || !regPassword) {
      setError('All fields are required.'); return;
    }
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters.'); return;
    }
    setLoading(true);
    try {
      const { user } = await SoulSyncAPI.register(regUsername.trim(), regEmail.trim(), regPassword);
      setIsEntering(true);
      setTimeout(() => onEnter(user), 1800);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!loginEmail.trim() || !loginPassword) {
      setError('Email and password are required.'); return;
    }
    setLoading(true);
    try {
      const { user } = await SoulSyncAPI.login(loginEmail.trim(), loginPassword);
      setIsEntering(true);
      setTimeout(() => onEnter(user), 1800);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'w-full bg-slate-50 dark:bg-dark-accent border border-slate-200 dark:border-white/10 rounded-2xl px-5 py-3.5 text-slate-700 dark:text-white focus:outline-none focus:ring-4 ring-indigo-500/10 text-sm';
  const btnCls   = 'w-full bg-indigo-600 text-white py-4 rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-xs shadow-xl hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100';

  return (
    <div className="h-screen w-full relative flex flex-col items-center justify-center overflow-hidden bg-white dark:bg-dark-base">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[40rem] h-[40rem] bg-indigo-500/10 rounded-full blur-[140px] animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-[50rem] h-[50rem] bg-rose-400/10 rounded-full blur-[160px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      {/* Entrance overlay */}
      {isEntering && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white dark:bg-dark-base animate-fadeIn">
          <div className="w-16 h-16 rounded-[1.25rem] bg-indigo-600 flex items-center justify-center text-3xl animate-soul-glow mb-8">🕊️</div>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.6em] animate-pulse">Opening your sanctuary...</p>
        </div>
      )}

      <div className={`transition-all duration-700 w-full max-w-sm px-6 relative z-10 ${isEntering ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-[1.75rem] bg-indigo-600 flex items-center justify-center text-4xl shadow-2xl shadow-indigo-500/30 mb-5 animate-float">🕊️</div>
          <h1 className="text-5xl font-black font-brand text-slate-800 dark:text-white tracking-tighter">SoulSync</h1>
          <p className="text-sm text-slate-400 dark:text-slate-500 font-medium mt-2 italic">"Your inner silence is the portal."</p>
        </div>

        {/* Welcome screen */}
        {mode === 'welcome' && (
          <div className="flex flex-col gap-3 animate-pop-in">
            <button onClick={() => { setMode('login'); setError(''); }} className={btnCls}>
              Sign In
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className="w-full bg-white dark:bg-dark-accent text-indigo-600 dark:text-indigo-400 py-4 rounded-[2.5rem] border-2 border-indigo-100 dark:border-indigo-900/30 font-black uppercase tracking-widest text-xs hover:bg-indigo-50 transition-all"
            >
              Create Account
            </button>
            {deferredPrompt && (
              <button onClick={handleInstall} className="w-full text-slate-400 py-3 font-black uppercase tracking-widest text-[9px] hover:text-indigo-500 transition-all flex items-center justify-center gap-2">
                <span>📥</span> Install Sanctuary
              </button>
            )}
            <p className="text-center text-[9px] text-slate-300 dark:text-slate-600 font-black uppercase tracking-widest mt-2">Private • Secure • Connected</p>
          </div>
        )}

        {/* Login form */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="flex flex-col gap-3 animate-pop-in">
            <input
              type="email" placeholder="Email address" value={loginEmail}
              onChange={e => setLoginEmail(e.target.value)} className={inputCls} autoComplete="email"
            />
            <input
              type="password" placeholder="Password" value={loginPassword}
              onChange={e => setLoginPassword(e.target.value)} className={inputCls} autoComplete="current-password"
            />
            {error && <p className="text-rose-500 text-xs font-semibold text-center px-2">{error}</p>}
            <button type="submit" disabled={loading} className={btnCls}>
              {loading ? 'Opening...' : 'Enter Sanctuary'}
            </button>
            <button type="button" onClick={() => { setMode('welcome'); setError(''); }} className="text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-indigo-500 transition-all py-2">
              ← Back
            </button>
          </form>
        )}

        {/* Register form */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} className="flex flex-col gap-3 animate-pop-in">
            <input
              type="text" placeholder="Choose a username" value={regUsername}
              onChange={e => setRegUsername(e.target.value)} className={inputCls} autoComplete="username"
            />
            <input
              type="email" placeholder="Email address" value={regEmail}
              onChange={e => setRegEmail(e.target.value)} className={inputCls} autoComplete="email"
            />
            <input
              type="password" placeholder="Password (min 6 chars)" value={regPassword}
              onChange={e => setRegPassword(e.target.value)} className={inputCls} autoComplete="new-password"
            />
            {error && <p className="text-rose-500 text-xs font-semibold text-center px-2">{error}</p>}
            <button type="submit" disabled={loading} className={btnCls}>
              {loading ? 'Creating sanctuary...' : 'Create Account'}
            </button>
            <button type="button" onClick={() => { setMode('welcome'); setError(''); }} className="text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-indigo-500 transition-all py-2">
              ← Back
            </button>
          </form>
        )}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default LandingPage;
