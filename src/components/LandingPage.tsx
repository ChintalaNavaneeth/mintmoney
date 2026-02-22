import { motion } from 'motion/react';
import { 
  Shield, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Briefcase, 
  Users, 
  Lock,
  Star,
  BarChart3
} from 'lucide-react';
import KiwiIcon from './KiwiIcon';

export default function LandingPage({ onAuth, onHowItWorks }: { onAuth: (mode: 'signin' | 'signup') => void, onHowItWorks: () => void }) {
  return (
    <div className="min-h-screen bg-mint-cream text-mint-dark font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-mint-dark/5 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KiwiIcon className="w-6 h-6 text-mint-orange" />
            <span className="font-bold text-xl tracking-tight">Mint Money</span>
          </div>
          <div className="flex items-center gap-6">
            <button onClick={() => onAuth('signin')} className="text-sm font-medium hover:text-mint-orange transition-colors">Sign In</button>
            <button onClick={() => onAuth('signup')} className="bg-mint-orange text-white px-5 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-all shadow-md shadow-mint-orange/20">Get Started</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 mb-6 text-xs font-semibold tracking-wider uppercase bg-mint-blue text-mint-dark rounded-full border border-mint-dark">
              The Future of GIG Work in India
            </span>
            <h1 className="text-6xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
              Earn by the Hour.<br />
              <span className="text-mint-orange">Hire with Confidence.</span>
            </h1>
            <p className="text-xl text-mint-dark/70 max-w-2xl mx-auto mb-10 leading-relaxed">
              Location-based GIG marketplace with secure UPI Mandate payments, 
              verified work completion, and transparent ratings.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={onHowItWorks}
                className="w-full sm:w-auto bg-mint-orange text-white px-10 py-4 rounded-2xl text-lg font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-lg shadow-mint-orange/20"
              >
                How it works <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white border-y border-mint-dark">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="space-y-4 p-8 rounded-3xl bg-mint-cream/30 border border-mint-dark">
              <div className="w-12 h-12 bg-mint-blue text-mint-dark rounded-xl flex items-center justify-center border border-mint-dark">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">UPI Mandate Secured</h3>
              <p className="text-mint-dark/60 leading-relaxed">
                Provider funds are locked before work starts. Payments are released only after verification.
              </p>
            </div>
            <div className="space-y-4 p-8 rounded-3xl bg-mint-cream/30 border border-mint-dark">
              <div className="w-12 h-12 bg-mint-orange/10 text-mint-orange rounded-xl flex items-center justify-center border border-mint-dark">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Hyperlocal Discovery</h3>
              <p className="text-mint-dark/60 leading-relaxed">
                Workers only see GIGs in their city. Providers hire from a pool of local, verified talent.
              </p>
            </div>
            <div className="space-y-4 p-8 rounded-3xl bg-mint-cream/30 border border-mint-dark">
              <div className="w-12 h-12 bg-mint-blue text-mint-dark rounded-xl flex items-center justify-center border border-mint-dark">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Verification Layer</h3>
              <p className="text-mint-dark/60 leading-relaxed">
                Every GIG is verified pre, during, and post-completion by independent verifiers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-mint-dark rounded-[3rem] p-12 md:p-20 text-white relative overflow-hidden border-4 border-black">
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight">
                Built on Data. Powered by Transparency.
              </h2>
              <div className="grid grid-cols-2 gap-8 mb-10">
                <div>
                  <div className="text-3xl font-bold mb-1 text-mint-orange">99.8%</div>
                  <div className="text-mint-blue text-sm uppercase tracking-wider font-semibold">Payment Success</div>
                </div>
                <div>
                  <div className="text-3xl font-bold mb-1 text-mint-orange">15k+</div>
                  <div className="text-mint-blue text-sm uppercase tracking-wider font-semibold">Verified GIGs</div>
                </div>
              </div>
              <p className="text-mint-cream/70 text-lg mb-8">
                Our role-restricted rating system ensures fair reviews. Workers rate providers, and providers rate workers—privately and securely.
              </p>
              <button 
                onClick={() => window.open('https://www.npci.org.in/product/autopay', '_blank')}
                className="bg-mint-orange text-white px-8 py-4 rounded-2xl font-bold hover:opacity-90 transition-all"
              >
                Learn about our UPI Mandate
              </button>
            </div>
            <div className="absolute top-0 right-0 w-1/2 h-full hidden lg:block">
              <div className="absolute inset-0 bg-gradient-to-l from-mint-dark to-transparent" />
              <img 
                src="https://picsum.photos/seed/trust/800/800" 
                alt="Trust" 
                className="w-full h-full object-cover opacity-20"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-mint-dark/5 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-mint-orange rounded flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="font-bold text-lg">Mint Money</span>
          </div>
          <div className="flex gap-8 text-sm text-mint-dark/60">
            <a href="#" className="hover:text-mint-orange">Terms</a>
            <a href="#" className="hover:text-mint-orange">Privacy</a>
            <a href="#" className="hover:text-mint-orange">Support</a>
            <a href="#" className="hover:text-mint-orange">Admin Login</a>
          </div>
          <div className="text-sm text-mint-dark/40">
            © 2026 Mint Money. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
