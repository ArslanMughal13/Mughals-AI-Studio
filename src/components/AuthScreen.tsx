import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  Lock, Mail, Star, Flame, Eye, EyeOff, ShieldAlert, Sparkles
} from 'lucide-react';
import mughalUltraAiLogo from '../assets/images/mughal_ultra_ai_logo_1779630626835.png';

interface AuthScreenProps {
  onAuthSuccess: (userEmail: string) => void;
  triggerNotification: (msg: string, type: 'info' | 'success' | 'warn') => void;
}

export default function AuthScreen({ onAuthSuccess, triggerNotification }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Bro, please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (!isSupabaseConfigured) {
      // Offline/Local developer bypass mode
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        // Successful lock bypass for the developer
        localStorage.setItem('mughal_workstation_unlocked', 'true');
        localStorage.setItem('mughal_user_email', email);
        triggerNotification(`Logged in successfully under local mode: ${email}`, 'success');
        onAuthSuccess(email);
      }, 850);
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await supabase!.auth.signUp({
          email,
          password,
        });
        
        if (error) throw error;
        
        if (data?.user?.identities?.length === 0) {
          setErrorMsg('This email is already registered. Try logging in instead!');
          setLoading(false);
          return;
        }

        triggerNotification('Account created! Please check your email for verification, or log in.', 'success');
        setIsSignUp(false);
      } else {
        const { data, error } = await supabase!.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        if (data.user) {
          localStorage.setItem('mughal_workstation_unlocked', 'true');
          localStorage.setItem('mughal_user_email', data.user.email || email);
          triggerNotification(`Welcome back, ${data.user.email}!`, 'success');
          onAuthSuccess(data.user.email || email);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
      triggerNotification(err.message || 'Authentication error', 'warn');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    if (!isSupabaseConfigured) {
      // Local mode Google simulate
      const mockEmail = "muhammadzeshan13105@gmail.com";
      localStorage.setItem('mughal_workstation_unlocked', 'true');
      localStorage.setItem('mughal_user_email', mockEmail);
      triggerNotification("Google login simulation successful!", "success");
      onAuthSuccess(mockEmail);
      return;
    }

    try {
      setLoading(true);
      const { error } = await supabase!.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        }
      });
      if (error) throw error;
    } catch (err: any) {
      setErrorMsg(err.message || 'Google Auth failed to initialize.');
    } finally {
      setLoading(false);
    }
  };

  const handleBypass = () => {
    const devMail = "muhammadzeshan13105@gmail.com";
    localStorage.setItem('mughal_workstation_unlocked', 'true');
    localStorage.setItem('mughal_user_email', devMail);
    triggerNotification("Auto-logged into premium workstation developer mode!", "success");
    onAuthSuccess(devMail);
  };

  return (
    <div className="fixed inset-0 bg-[#020202] z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Background decoration glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-md w-full bg-zinc-950 border border-zinc-900 rounded-3xl p-8 shadow-2xl relative">
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-teal-500 via-emerald-500 to-purple-500" />
        
        {/* Top Branding Logo */}
        <div className="mx-auto size-20 mb-5 rounded-full overflow-hidden border-2 border-teal-500 bg-black shadow-lg shadow-teal-500/10 flex items-center justify-center relative">
          <img src={mughalUltraAiLogo} alt="Mughal Ultra AI logo" className="w-full h-full object-cover" />
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-display font-black tracking-wider bg-gradient-to-r from-teal-400 via-emerald-400 to-purple-400 bg-clip-text text-transparent uppercase">
            Mughal Ultra AI SaaS
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">
            Create cinema VFX videos, HD images, and synth soundscapes in seconds.
          </p>
        </div>

        {/* Database Status Alert */}
        {!isSupabaseConfigured && (
          <div className="mb-4 bg-amber-950/20 border border-amber-900/40 rounded-xl p-3 flex items-start gap-2.5 text-left">
            <ShieldAlert className="size-4.5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-amber-400 block">Supabase Integration Demo</span>
              <p className="text-[11px] text-zinc-400 leading-normal">
                Credentials not in environment variables yet. Running in **Local Developer Mode**. Register as normal or click **By-pass**!
              </p>
            </div>
          </div>
        )}

        {/* Auth Tabs */}
        <div className="flex gap-2 p-1 bg-zinc-900/50 rounded-xl mb-5">
          <button 
            type="button" 
            onClick={() => { setIsSignUp(false); setErrorMsg(''); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${!isSignUp ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            Sign In
          </button>
          <button 
            type="button" 
            onClick={() => { setIsSignUp(true); setErrorMsg(''); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${isSignUp ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-400 block">Email Address</label>
            <div className="relative">
              <Mail className="size-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full bg-zinc-900/80 border border-zinc-850 focus:border-teal-500/80 focus:ring-1 focus:ring-teal-500/10 text-zinc-100 placeholder-zinc-600 rounded-xl pl-11 pr-4 py-2.5 text-xs transition-all outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-mono tracking-wider text-zinc-400 block">Secure Password</label>
            <div className="relative">
              <Lock className="size-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full bg-zinc-900/80 border border-zinc-850 focus:border-teal-500/80 focus:ring-1 focus:ring-teal-500/10 text-zinc-100 placeholder-zinc-600 rounded-xl pl-11 pr-11 py-2.5 text-xs transition-all outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="text-[11px] text-rose-400 bg-rose-950/20 border border-rose-900/30 px-3 py-2 rounded-xl text-left font-sans">
              ⚠️ {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-zinc-950 font-bold py-3 rounded-xl transition-all font-display text-xs tracking-wide shadow-lg shadow-teal-500/10 disabled:opacity-50 cursor-pointer text-center flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <span className="animate-spin border-2 border-zinc-950 border-t-transparent rounded-full size-4" />
            ) : isSignUp ? (
              <>
                <Sparkles className="size-4" /> Sign Up & Register
              </>
            ) : (
              <>
                <Flame className="size-4 fill-current" /> Sign In to Workstation
              </>
            )}
          </button>
        </form>

        <div className="relative flex py-4 items-center">
          <div className="flex-grow border-t border-zinc-900"></div>
          <span className="flex-shrink mx-3 text-[10px] text-zinc-500 font-mono uppercase tracking-widest">or integrate</span>
          <div className="flex-grow border-t border-zinc-900"></div>
        </div>

        {/* Social Google Login Button */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full bg-zinc-905 hover:bg-zinc-850 text-zinc-100 border border-zinc-800/80 font-semibold py-3 rounded-xl transition-all text-xs cursor-pointer flex items-center justify-center gap-2"
        >
          {/* SVG Google icon logo style */}
          <svg className="size-4 text-white" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          Continue with Google Account
        </button>

        {/* Direct Developer Bypass Trigger */}
        <button
          type="button"
          onClick={handleBypass}
          className="w-full mt-3 bg-zinc-900/40 hover:bg-[#070707] text-zinc-400 hover:text-teal-400 border border-zinc-900 font-mono py-2 rounded-lg transition-all text-[10px] cursor-pointer flex items-center justify-center gap-1.5"
        >
          ⚡ Direct Developer Bypass (muhammadzeshan13105@gmail.com)
        </button>

        <div className="mt-5 pt-4 border-t border-zinc-900 flex justify-between text-[9px] font-mono text-zinc-500">
          <span>SECURE PROTOCOL V3</span>
          <span>SYSTEM: SaaS ENABLED</span>
        </div>
      </div>
    </div>
  );
}
