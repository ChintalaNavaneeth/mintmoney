import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import LandingPage from './components/LandingPage';
import HowItWorks from './components/HowItWorks';
import WorkerDashboard from './components/WorkerDashboard';
import ProviderDashboard from './components/ProviderDashboard';
import AdminAnalytics from './components/AdminAnalytics';
import VerifierDashboard from './components/VerifierDashboard';
import { Loader2, ArrowLeft, MapPin, Phone, Mail, Building2, Briefcase, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from './services/supabase';

export default function App() {
  const { user, profile, loading } = useAuth();
  const [view, setView] = useState<'landing' | 'how-it-works'>('landing');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup');
  const [authStep, setAuthStep] = useState<'initial' | 'email' | 'details'>('initial');
  const [userRole, setUserRole] = useState<'worker' | 'provider' | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMessage, setAuthSuccessMessage] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    businessName: '',
    businessType: '',
    description: '',
    phone: '',
    location: ''
  });

  const handleLocationRequest = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData(prev => ({
          ...prev,
          location: `${position.coords.latitude}, ${position.coords.longitude}`
        }));
      });
    }
  };

  const handleAuthTrigger = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthStep('email');
    setUserRole('worker'); // Default role
    setAuthError(null);
    setAuthSuccessMessage(null);
    setShowAuthModal(true);
  };

  const handleAuthAction = async () => {
    setAuthError(null);
    setAuthLoading(true);

    try {
      if (authMode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.fullName,
              role: userRole,
            }
          }
        });
        if (error) throw error;

        // On signup success, don't login yet. Go to signin and show message.
        setAuthSuccessMessage("Your account has been created. Please check your email and verify your address before logging in.");
        setAuthMode('signin');
        setFormData(prev => ({ ...prev, password: '' })); // Clear password for security
        return; // Success, but stay in modal to show message
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password
        });
        if (error) throw error;
        if (!data.session) {
          throw new Error("No session created. Please check your email for verification.");
        }
      }
      setShowAuthModal(false);
    } catch (error: any) {
      setAuthError(error.message || 'An error occurred during authentication');
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mint-cream">
        <Loader2 className="w-8 h-8 text-mint-orange animate-spin" />
      </div>
    );
  }

  if (!user) {
    if (view === 'how-it-works') {
      return <HowItWorks onBack={() => setView('landing')} />;
    }

    return (
      <>
        <LandingPage
          onAuth={handleAuthTrigger}
          onHowItWorks={() => setView('how-it-works')}
        />
        <AnimatePresence>
          {showAuthModal && (
            <div className="fixed inset-0 bg-mint-dark/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl relative overflow-hidden border-4 border-mint-dark"
              >
                {/* Background Accent */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-mint-blue/30 rounded-full -mr-16 -mt-16 blur-3xl" />

                {authStep !== 'email' && (
                  <button
                    onClick={() => setAuthStep('email')}
                    className="absolute top-8 left-8 p-2 hover:bg-mint-cream rounded-full transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-mint-dark" />
                  </button>
                )}

                <div className="relative z-10">
                  <h2 className="text-3xl font-bold mb-2 text-mint-dark text-center">
                    {authMode === 'signup' ? 'Create Account' : 'Welcome Back'}
                  </h2>
                  <p className="text-mint-dark/50 mb-8 text-center">
                    {authMode === 'signup' ? 'Join the hyperlocal GIG revolution.' : 'Sign in to your account.'}
                  </p>

                  <div className="space-y-6">
                    {authSuccessMessage && (
                      <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-2xl text-green-700 text-sm">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <p>{authSuccessMessage}</p>
                      </div>
                    )}

                    {authMode === 'signup' && (
                      <div>
                        <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                        <input
                          type="text"
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all text-mint-dark"
                          placeholder="Should be same as your Government ID"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all text-mint-dark"
                        placeholder="name@example.com"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Password</label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all text-mint-dark"
                        placeholder="••••••••"
                      />
                    </div>

                    {authMode === 'signup' && (
                      <div className="space-y-4">
                        <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1 text-center">Select Your Role</label>
                        <div className="flex p-1 bg-mint-cream rounded-2xl relative border border-mint-dark">
                          <motion.div
                            className="absolute inset-y-1 bg-white rounded-xl shadow-sm z-0 border border-mint-dark"
                            initial={false}
                            animate={{
                              x: userRole === 'worker' ? 0 : '100%',
                              width: 'calc(50% - 4px)'
                            }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          />
                          <button
                            onClick={() => setUserRole('worker')}
                            className={`flex-1 py-3 text-sm font-bold relative z-10 transition-colors ${userRole === 'worker' ? 'text-mint-orange' : 'text-mint-dark/40'}`}
                          >
                            GIG Worker
                          </button>
                          <button
                            onClick={() => setUserRole('provider')}
                            className={`flex-1 py-3 text-sm font-bold relative z-10 transition-colors ${userRole === 'provider' ? 'text-mint-orange' : 'text-mint-dark/40'}`}
                          >
                            GIG Provider
                          </button>
                        </div>
                      </div>
                    )}

                    {authError && (
                      <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <p>{authError}</p>
                      </div>
                    )}

                    <button
                      disabled={authLoading || !formData.email || !formData.password || (authMode === 'signup' && !formData.fullName)}
                      onClick={handleAuthAction}
                      className="w-full bg-mint-orange text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-mint-orange/20 disabled:opacity-30 flex items-center justify-center gap-2"
                    >
                      {authLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        authMode === 'signup' ? 'Create Account' : 'Sign In'
                      )}
                    </button>
                  </div>

                  <button
                    onClick={() => setShowAuthModal(false)}
                    className="w-full mt-6 flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-mint-dark/10 text-mint-dark/50 font-bold hover:bg-mint-cream transition-all group"
                  >
                    <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    Back to Home
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </>
    );
  }

  // Role-based routing
  const role = profile?.role || (user?.user_metadata?.role as 'worker' | 'provider' | 'verifier' | 'admin');

  switch (role) {
    case 'worker':
      return <WorkerDashboard />;
    case 'provider':
      return <ProviderDashboard />;
    case 'verifier':
      return <VerifierDashboard />;
    case 'admin':
      return <AdminAnalytics />;
    default:
      return <WorkerDashboard />;
  }
}

function Input({ label, value, onChange, placeholder, isTextArea = false }: any) {
  return (
    <div>
      <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">{label}</label>
      {isTextArea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all text-mint-dark h-24 resize-none"
          placeholder={placeholder}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all text-mint-dark"
          placeholder={placeholder}
        />
      )}
    </div>
  );
}
