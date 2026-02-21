import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase, Profile } from '../services/supabase';
import {
    CheckCircle2,
    XCircle,
    MapPin,
    Phone,
    Building2,
    Clock,
    Shield,
    Eye,
    LogOut,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function VerifierDashboard() {
    const { signOut } = useAuth();
    const [pendingProfiles, setPendingProfiles] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        fetchPendingProfiles();
    }, []);

    const fetchPendingProfiles = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('verification_status', 'pending')
            .eq('role', 'provider')
            .order('created_at', { ascending: true });

        if (!error && data) {
            setPendingProfiles(data);
        }
        setLoading(false);
    };

    const handleVerify = async (id: string, status: 'verified' | 'rejected') => {
        setActionLoading(id);
        const { error } = await supabase
            .from('profiles')
            .update({ verification_status: status })
            .eq('id', id);

        if (!error) {
            setPendingProfiles(prev => prev.filter(p => p.id !== id));
            if (selectedProfile?.id === id) setSelectedProfile(null);
        } else {
            alert(error.message);
        }
        setActionLoading(null);
    };

    return (
        <div className="min-h-screen bg-mint-cream">
            {/* Top Bar */}
            <header className="bg-white border-b border-mint-dark h-20 px-8 flex items-center justify-between fixed top-0 w-full z-50">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-mint-orange rounded-xl flex items-center justify-center shadow-lg shadow-mint-orange/20">
                        <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <span className="font-bold text-xl block leading-none">Verifier Console</span>
                        <span className="text-[10px] uppercase tracking-widest font-bold text-mint-orange">Mint Money Network</span>
                    </div>
                </div>
                <button
                    onClick={signOut}
                    className="p-3 hover:bg-rose-50 text-mint-dark/40 hover:text-rose-600 rounded-xl transition-all border border-transparent hover:border-rose-100 flex items-center gap-2 font-bold text-sm"
                >
                    <LogOut className="w-5 h-5" /> Sign Out
                </button>
            </header>

            <main className="pt-28 pb-12 px-8 max-w-7xl mx-auto">
                <div className="grid lg:grid-cols-3 gap-8">

                    {/* List Section */}
                    <div className="lg:col-span-1 space-y-4">
                        <div className="p-4 bg-white rounded-2xl border border-mint-dark flex items-center justify-between">
                            <h2 className="font-bold flex items-center gap-2">
                                <Clock className="w-5 h-5 text-mint-orange" />
                                Pending ({pendingProfiles.length})
                            </h2>
                        </div>

                        {loading ? (
                            <div className="p-12 text-center text-mint-dark/30">Loading...</div>
                        ) : pendingProfiles.length === 0 ? (
                            <div className="p-12 text-center bg-white rounded-[2rem] border border-dashed border-mint-dark/20 text-mint-dark/30">
                                All verifications cleared! 🎉
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {pendingProfiles.map(p => (
                                    <motion.button
                                        layoutId={p.id}
                                        key={p.id}
                                        onClick={() => setSelectedProfile(p)}
                                        className={`w-full p-6 text-left rounded-3xl border transition-all ${selectedProfile?.id === p.id
                                                ? 'bg-mint-dark text-white border-mint-dark'
                                                : 'bg-white border-mint-dark hover:border-mint-orange'
                                            }`}
                                    >
                                        <h3 className="font-bold text-lg">{p.workplace_name}</h3>
                                        <p className={`text-xs uppercase tracking-widest font-bold mt-1 ${selectedProfile?.id === p.id ? 'text-mint-blue' : 'text-mint-dark/40'
                                            }`}>
                                            {p.workplace_category}
                                        </p>
                                        <div className="flex items-center gap-2 mt-4 opacity-70">
                                            <MapPin className="w-4 h-4" />
                                            <span className="text-xs truncate">{p.workplace_address}</span>
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Detail Section */}
                    <div className="lg:col-span-2">
                        <AnimatePresence mode="wait">
                            {selectedProfile ? (
                                <motion.div
                                    key={selectedProfile.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="bg-white rounded-[3rem] border-4 border-mint-dark shadow-2xl p-10 sticky top-28"
                                >
                                    <div className="flex items-start justify-between mb-10">
                                        <div>
                                            <h2 className="text-4xl font-bold text-mint-dark">{selectedProfile.workplace_name}</h2>
                                            <div className="flex gap-4 mt-2">
                                                <span className="px-3 py-1 bg-mint-cream rounded-full text-xs font-bold uppercase tracking-wider text-mint-dark/60 border border-mint-dark/10">
                                                    {selectedProfile.workplace_category}
                                                </span>
                                                <span className="flex items-center gap-1 text-sm text-mint-dark/40">
                                                    <Clock className="w-4 h-4" />
                                                    {new Date(selectedProfile.created_at!).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                disabled={!!actionLoading}
                                                onClick={() => handleVerify(selectedProfile.id, 'rejected')}
                                                className="p-4 bg-rose-50 text-rose-600 rounded-2xl border-2 border-rose-100 hover:bg-rose-100 transition-all shadow-md active:shadow-sm disabled:opacity-50"
                                            >
                                                <XCircle className="w-6 h-6" />
                                            </button>
                                            <button
                                                disabled={!!actionLoading}
                                                onClick={() => handleVerify(selectedProfile.id, 'verified')}
                                                className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl border-2 border-emerald-100 hover:bg-emerald-100 transition-all shadow-md active:shadow-sm disabled:opacity-50"
                                            >
                                                {actionLoading === selectedProfile.id ? <Loader2 className="w-6 h-6 animate-spin" /> : <CheckCircle2 className="w-6 h-6" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-10">
                                        <div className="space-y-8">
                                            <div>
                                                <label className="text-[10px] uppercase font-bold tracking-widest text-mint-dark/40 block mb-2">Location & Contact</label>
                                                <div className="space-y-4">
                                                    <div className="flex items-center gap-4 p-4 bg-mint-cream/50 rounded-2xl border border-mint-dark/5">
                                                        <Phone className="w-5 h-5 text-mint-orange" />
                                                        <span className="font-bold">{selectedProfile.workplace_phone}</span>
                                                    </div>
                                                    <div className="flex items-center gap-4 p-4 bg-mint-cream/50 rounded-2xl border border-mint-dark/5">
                                                        <MapPin className="w-5 h-5 text-mint-orange" />
                                                        <span className="text-sm font-medium">{selectedProfile.workplace_location}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="text-[10px] uppercase font-bold tracking-widest text-mint-dark/40 block mb-2">Detailed Address</label>
                                                <p className="text-mint-dark/70 bg-mint-cream/30 p-6 rounded-3xl border border-mint-dark/5 leading-relaxed">
                                                    {selectedProfile.workplace_address}
                                                </p>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-[10px] uppercase font-bold tracking-widest text-mint-dark/40 block mb-2">Workplace Evidence</label>
                                            <div className="grid grid-cols-2 gap-3">
                                                {selectedProfile.workplace_images?.map((url, i) => (
                                                    <div key={i} className="aspect-square bg-mint-cream rounded-2xl overflow-hidden border border-mint-dark/10 group cursor-pointer relative">
                                                        <img src={url} alt="Workplace" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                        <div className="absolute inset-0 bg-mint-dark/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                            <Eye className="w-8 h-8 text-white" />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="h-[600px] flex flex-col items-center justify-center text-center opacity-20">
                                    <Building2 className="w-24 h-24 mb-6" />
                                    <p className="text-xl font-bold">Select a profile to start verification</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>

                </div>
            </main>
        </div>
    );
}
