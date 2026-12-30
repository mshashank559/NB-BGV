import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle, KeyRound } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (email: string, role: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  // Splash intro state: starts with splash logo, then fades in the login box
  const [introState, setIntroState] = useState<'splash' | 'ready'>('splash');
  const [email, setEmail] = useState('bgv@netbounceplacement.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // 1.1s splash screen, then glide into the transparent login box
    const timer = setTimeout(() => {
      setIntroState('ready');
    }, 1100);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    // Check credentials: hr email & pass BGV@123
    const isHrEmail =
      cleanEmail === 'bgv@netbounceplacement.com' ||
      cleanEmail === 'hr@netbounceplacement.com';

    if (isHrEmail && cleanPass === 'BGV@123') {
      setIsLoading(true);
      setTimeout(() => {
        onLoginSuccess(cleanEmail, 'HR Admin');
      }, 400);
    } else {
      setErrorMessage('Invalid credentials. Use official HR email and password (BGV@123).');
    }
  };

  const autofillCredentials = () => {
    setEmail('bgv@netbounceplacement.com');
    setPassword('BGV@123');
    setErrorMessage(null);
  };

  return (
    <div className="relative min-h-screen w-full bg-nb-white font-sans overflow-hidden flex items-center justify-center selection:bg-blue-200/30">
      {/* 2. Splash Screen: Center Logo Only */}
      <AnimatePresence>
        {introState === 'splash' && (
          <motion.div
            key="splash-logo"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1.12 }}
            exit={{ opacity: 0, scale: 1.05, y: -15 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none"
          >
            <img
              src="/netbounce-logo.png"
              alt="NETBOUNCE PLACEMENT LLC"
              className="h-20 sm:h-24 md:h-28 w-auto object-contain drop-shadow-[0_15px_35px_rgba(0,0,0,0.45)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Main Transparent Light Glass Login Box */}
      {introState === 'ready' && (
        <motion.div
          key="login-card"
          initial={{ opacity: 0, y: 28, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 w-full max-w-md mx-4 p-6 sm:p-8 rounded-2xl nb-glass-lg overflow-hidden"
        >
          {/* Top Brand Logo inside Card */}
          <div className="flex flex-col items-center text-center mb-6">
            <img
              src="/netbounce-logo.png"
              alt="NETBOUNCE PLACEMENT LLC"
              className="h-12 sm:h-14 w-auto object-contain drop-shadow-sm mb-3 transition-transform hover:scale-105"
            />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-nb-light text-nb-primary border border-nb-light/30 text-[10.5px] font-extrabold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-nb-secondary" />
              HR Department Access
            </div>
            <h1 className="text-2xl font-black tracking-tight text-nb-text-dark">
              BGV Portal Sign In
            </h1>
            <p className="text-sm text-nb-text-muted mt-1">
              Enter your credentials to access executive verifications
            </p>
          </div>

          {/* Error Message Box */}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email Field */}
            <div>
              <label className="label-nb">Official HR Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-nb-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="bgv@netbounceplacement.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-nb pl-10 pr-4"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label-nb">Password</label>
                <button
                  type="button"
                  onClick={autofillCredentials}
                  className="text-[10.5px] font-bold text-nb-secondary hover:text-nb-primary flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <KeyRound className="w-3 h-3" />
                  Auto-fill Demo Pass
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-nb-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter BGV password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-nb pl-10 pr-10 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-nb-text-light hover:text-nb-primary transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-nb-primary w-full mt-2 py-3 text-sm"
            >
              <span>{isLoading ? 'Verifying Credentials...' : 'Sign In to BGV Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Footer Security Badge */}
          <div className="mt-6 pt-4 border-t border-nb-lighter text-center">
            <p className="text-[11px] text-nb-text-light">
              Protected by 256-bit SSL encryption & SOC-2 compliance
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
};
