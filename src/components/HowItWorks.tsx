import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Mail, 
  Building2, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  Layers, 
  Navigation,
  Briefcase
} from 'lucide-react';

export default function HowItWorks({ onBack }: { onBack: () => void }) {
  const [activeRole, setActiveRole] = useState<'provider' | 'worker'>('provider');

  return (
    <div className="min-h-screen bg-mint-cream text-mint-dark font-sans p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-mint-dark/60 hover:text-mint-orange transition-colors mb-12 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs">Back to Home</span>
        </button>

        <header className="mb-12 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">How Mint Money Works</h1>
          <p className="text-xl text-mint-dark/60 max-w-2xl mx-auto mb-10">
            We've built a trust-first marketplace for local GIG work. Select your role to see how it works for you.
          </p>

          {/* Role Toggle */}
          <div className="max-w-md mx-auto mb-16">
            <div className="flex p-1 bg-white rounded-2xl relative border border-mint-dark/5 shadow-sm">
              <motion.div 
                className="absolute inset-y-1 bg-mint-orange rounded-xl shadow-md z-0"
                initial={false}
                animate={{ 
                  x: activeRole === 'provider' ? 0 : '100%',
                  width: 'calc(50% - 4px)'
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
              <button 
                onClick={() => setActiveRole('provider')}
                className={`flex-1 py-4 text-sm font-bold relative z-10 transition-colors ${activeRole === 'provider' ? 'text-white' : 'text-mint-dark/40'}`}
              >
                GIG Provider
              </button>
              <button 
                onClick={() => setActiveRole('worker')}
                className={`flex-1 py-4 text-sm font-bold relative z-10 transition-colors ${activeRole === 'worker' ? 'text-white' : 'text-mint-dark/40'}`}
              >
                GIG Service
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-3xl mx-auto pb-20">
          <AnimatePresence mode="wait">
            {activeRole === 'provider' ? (
              <motion.section 
                key="provider"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-12"
              >
                <div className="flex items-center gap-4 justify-center mb-8">
                  <div className="w-14 h-14 bg-mint-orange text-white rounded-2xl flex items-center justify-center shadow-lg shadow-mint-orange/20 border border-mint-dark">
                    <Building2 className="w-7 h-7" />
                  </div>
                  <h2 className="text-3xl font-bold">For GIG Providers</h2>
                </div>

                <div className="space-y-8 relative before:absolute before:left-[27px] before:top-8 before:bottom-8 before:w-0.5 before:bg-mint-orange/10">
                  <Step 
                    icon={<Mail className="w-5 h-5" />} 
                    title="Account Registration" 
                    desc="Create your business account and verify your email to begin the onboarding process." 
                  />
                  <Step 
                    icon={<MapPin className="w-5 h-5" />} 
                    title="Business Profiling" 
                    desc="Provide your business name, category, verified contact number, and precise pinpoint location." 
                  />
                  <Step 
                    icon={<ShieldCheck className="w-5 h-5" />} 
                    title="Physical Identity Check" 
                    desc="A registered Mint Money verifier will visit your business location for a one-time identity verification." 
                  />
                  <Step 
                    icon={<CheckCircle2 className="w-5 h-5" />} 
                    title="Account Activation" 
                    desc="Once verified, your account is activated, allowing you to access the provider dashboard." 
                  />
                  <Step 
                    icon={<Briefcase className="w-5 h-5" />} 
                    title="Post and Hire" 
                    desc="Start posting GIG jobs, review applicants, and hire local talent with confidence." 
                    isLast
                  />
                </div>
              </motion.section>
            ) : (
              <motion.section 
                key="worker"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                <div className="flex items-center gap-4 justify-center mb-8">
                  <div className="w-14 h-14 bg-mint-blue text-mint-dark rounded-2xl flex items-center justify-center shadow-lg shadow-mint-blue/20 border border-mint-dark">
                    <Layers className="w-7 h-7" />
                  </div>
                  <h2 className="text-3xl font-bold">For GIG Services</h2>
                </div>

                <div className="space-y-8 relative before:absolute before:left-[27px] before:top-8 before:bottom-8 before:w-0.5 before:bg-mint-blue/30">
                  <Step 
                    icon={<Mail className="w-5 h-5" />} 
                    title="Register & Verify" 
                    desc="Sign up with your email and complete the initial verification process." 
                    color="bg-mint-blue"
                  />
                  <Step 
                    icon={<ShieldCheck className="w-5 h-5" />} 
                    title="Government ID verification" 
                    desc="Complete your mandatory Government ID verification to ensure a secure and trusted profile." 
                    color="bg-mint-blue"
                  />
                  <Step 
                    icon={<Layers className="w-5 h-5" />} 
                    title="Choose Categories" 
                    desc="Select the types of work you're skilled in from our available categories." 
                    color="bg-mint-blue"
                  />
                  <Step 
                    icon={<Navigation className="w-5 h-5" />} 
                    title="Set Your Radius" 
                    desc="Increase your search radius from 5km up to 30km+ to find GIGs near you." 
                    color="bg-mint-blue"
                  />
                  <Step 
                    icon={<span className="text-xl font-bold">₹</span>} 
                    title="Apply & Earn" 
                    desc="See all available GIGs in your area and send requests to start working." 
                    color="bg-mint-blue"
                    isLast
                  />
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Step({ icon, title, desc, color = "bg-mint-orange", isLast = false }: any) {
  return (
    <div className="flex gap-6 relative z-10">
      <div className={`w-14 h-14 shrink-0 ${color} ${color === 'bg-mint-orange' ? 'text-white' : 'text-mint-dark'} rounded-2xl flex items-center justify-center shadow-sm border border-mint-dark`}>
        {icon}
      </div>
      <div className="pt-2">
        <h4 className="text-xl font-bold mb-2">{title}</h4>
        <p className="text-mint-dark/60 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
