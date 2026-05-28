/**
 * LoginSystem.tsx
 * 
 * ChatGPT / Claude AI Pro style login with:
 * - Email + Password login
 * - Google OAuth (redirect based)
 * - Session persistence (localStorage)
 * - Clean professional UI
 * 
 * SETUP:
 * 1. Google OAuth: console.cloud.google.com pe project banao
 *    - OAuth 2.0 Client ID lo
 *    - VITE_GOOGLE_CLIENT_ID=your_client_id .env mein add karo
 * 2. Simple email login: koi backend nahi chahiye - localStorage mein save hota hai
 */

import React, { useState, useEffect } from 'react';
import { Sparkles, Mail, Lock, Eye, EyeOff, ArrowRight, Film, Chrome } from 'lucide-react';

// ==========================================
// TYPES
// ==========================================
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  loginMethod: 'email' | 'google';
  createdAt: string;
}

// ==========================================
// AUTH HELPERS
// ==========================================
export function getCurrentUser(): User | null {
  try {
    const stored = localStorage.getItem('mughal_ai_user');
    return stored ? JSON.parse(stored) : null;
  } catch { return null; }
}

export function saveUser(user: User): void {
  localStorage.setItem('mughal_ai_user', JSON.stringify(user));
}

export function logoutUser(): void {
  localStorage.removeItem('mughal_ai_user');
  window.location.reload();
}

// ==========================================
// GOOGLE OAUTH HELPER
// ==========================================
function initGoogleLogin(clientId: string, callback: (user: User) => void) {
  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.async = true;
  script.defer = true;
  script.onload = () => {
    (window as any).google?.accounts.id.initialize({
      client_id: clientId,
      callback: (response: any) => {
        // Decode JWT token from Google
        const base64Url = response.credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(window.atob(base64));
        const googleUser: User = {
          id: payload.sub,
          name: payload.name,
          email: payload.email,
          avatar: payload.picture,
          loginMethod: 'google',
          createdAt: new Date().toISOString()
        };
        callback(googleUser);
      }
    });
    (window as any).google?.accounts.id.prompt();
  };
  document.head.appendChild(script);
}

// ==========================================
// SIMPLE EMAIL AUTH (localStorage based)
// Demo ke liye - production mein backend chahiye
// ==========================================
function authenticateEmail(email: string, password: string): User | null {
  // Registered users check karo
  const stored = localStorage.getItem('mughal_registered_users');
  const users: Record<string, { password: string; user: User }> = stored ? JSON.parse(stored) : {};
  
  if (users[email] && users[email].password === btoa(password)) {
    return users[email].user;
  }
  return null;
}

function registerEmail(name: string, email: string, password: string): User {
  const stored = localStorage.getItem('mughal_registered_users');
  const users: Record<string, { password: string; user: User }> = stored ? JSON.parse(stored) : {};
  
  const newUser: User = {
    id: `user_${Date.now()}`,
    name,
    email,
    loginMethod: 'email',
    createdAt: new Date().toISOString()
  };
  
  users[email] = { password: btoa(password), user: newUser };
  localStorage.setItem('mughal_registered_users', JSON.stringify(users));
  return newUser;
}

// ==========================================
// LOGIN COMPONENT
// ==========================================
interface LoginSystemProps {
  onLogin: (user: User) => void;
}

export default function LoginSystem({ onLogin }: LoginSystemProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Google Client ID - .env se lo
  const googleClientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '';

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    await new Promise(r => setTimeout(r, 600)); // Loading feel

    try {
      if (mode === 'login') {
        const user = authenticateEmail(email, password);
        if (user) {
          saveUser(user);
          onLogin(user);
        } else {
          setError('Incorrect email or password. Please try again.');
        }
      } else {
        // Register
        if (!name.trim()) { setError('Name is required.'); setLoading(false); return; }
        if (email.length < 5 || !email.includes('@')) { setError('Please enter a valid email address.'); setLoading(false); return; }
        if (password.length < 6) { setError('Password must be at least 6 characters long.'); setLoading(false); return; }
        
        const stored = localStorage.getItem('mughal_registered_users');
        const users = stored ? JSON.parse(stored) : {};
        if (users[email]) { setError('This email is already registered. Please sign in instead.'); setLoading(false); return; }
        
        const user = registerEmail(name, email, password);
        saveUser(user);
        onLogin(user);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    }
    setLoading(false);
  };

  const handleGoogleLogin = () => {
    if (!googleClientId) {
      setError('To enable Google Sign-In, please add VITE_GOOGLE_CLIENT_ID to your .env file. For now, please register or login using the Email option below.');
      return;
    }
    setLoading(true);
    initGoogleLogin(googleClientId, (user) => {
      saveUser(user);
      onLogin(user);
      setLoading(false);
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background blur effects */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-teal-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-gradient-to-tr from-teal-500 via-emerald-600 to-purple-600 p-[2px] mb-4 mx-auto">
            <div className="size-full bg-zinc-950 rounded-[14px] flex items-center justify-center">
              <Film className="size-7 text-teal-400" />
            </div>
          </div>
          <h1 className="text-2xl font-black tracking-wider text-white uppercase">
            Mughal AI Studio
          </h1>
          <p className="text-sm text-zinc-500 mt-1 font-mono">
            {mode === 'login' ? 'Sign in to your account' : 'Create a new account'}
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 backdrop-blur-sm shadow-2xl">
          
          {/* Tab switcher */}
          <div className="flex bg-zinc-950 rounded-xl p-1 mb-6 gap-1">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${mode === 'login' ? 'bg-teal-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${mode === 'register' ? 'bg-teal-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Register
            </button>
          </div>

          {/* Google Login Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm rounded-xl transition-all cursor-pointer disabled:opacity-60 shadow-sm mb-4"
          >
            {/* Google SVG icon */}
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>{mode === 'login' ? 'Sign In' : 'Sign Up'} with Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-zinc-800" />
            <span className="text-zinc-600 text-xs font-mono">or use email</span>
            <div className="flex-1 h-px bg-zinc-800" />
          </div>

          {/* Email Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            {mode === 'register' && (
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-teal-500 transition-colors"
                  required
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-teal-500 transition-colors"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-zinc-500" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:border-teal-500 transition-colors"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
              >
                {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            {error && (
              <div className="bg-red-950/40 border border-red-800/50 rounded-lg px-3 py-2 text-red-400 text-xs font-sans whitespace-pre-wrap">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-teal-500 hover:bg-teal-400 disabled:bg-zinc-700 text-zinc-950 font-bold text-sm rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed shadow-lg shadow-teal-500/20"
            >
              {loading ? (
                <div className="size-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <p className="text-center text-zinc-600 text-[11px] mt-4 font-mono">
            {mode === 'login'
              ? "Don't have an account? "
              : "Already have an account? "}
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="text-teal-400 hover:text-teal-300 cursor-pointer"
            >
              {mode === 'login' ? 'Register' : 'Sign In'}
            </button>
          </p>
        </div>

        <p className="text-center text-zinc-700 text-[10px] mt-4 font-mono">
          © 2026 Mughal AI Studio
        </p>
      </div>
    </div>
  );
}
