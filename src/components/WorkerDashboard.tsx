import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase, Gig } from '../services/supabase';
import {
  Briefcase,
  Wallet,
  MapPin,
  Clock,
  CheckCircle2,
  TrendingUp,
  Search,
  Filter,
  Heart,
  Bell,
  Star as StarIcon,
  Phone,
  Building2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function WorkerDashboard() {
  const { profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('find');
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<'city' | 'all'>('city');
  const [stats, setStats] = useState({
    completed: 0,
    active: 0,
    rating: profile?.rating_worker || 5.0,
    balance: (profile as any)?.balance || 0
  });

  useEffect(() => {
    if (profile?.id) {
      fetchGigs();
      fetchFavorites();
      fetchMyApplications();
      fetchStats();
    }

    // Real-time Subscription for Gigs
    const gigChannel = supabase
      .channel('gig-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'gigs'
        },
        (payload: any) => {
          if (payload.eventType === 'INSERT') {
            if (filterMode === 'all' || (payload.new.city === profile?.city)) {
              setGigs(prev => [payload.new as Gig, ...prev]);
              addNotification(`New gig available: ${payload.new.title}`);
            }
          } else if (payload.eventType === 'UPDATE') {
            setGigs(prev => prev.map(g => g.id === payload.new.id ? payload.new as Gig : g));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(gigChannel);
    };
  }, [profile?.id, profile?.city, filterMode]);

  useEffect(() => {
    if (!profile?.id) return;

    fetchMyApplications();
    fetchStats();

    const appsChannel = supabase
      .channel('worker-apps')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'applications', filter: `worker_id=eq.${profile.id}` },
        () => {
          console.log('Worker app update received!');
          fetchMyApplications();
          fetchStats();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(appsChannel);
    };
  }, [profile?.id]);

  const fetchGigs = async () => {
    setLoading(true);
    let query = supabase
      .from('gigs')
      .select('*')
      .eq('status', 'open')
      .order('created_at', { ascending: false });

    if (filterMode === 'city' && profile?.city) {
      query = query.eq('city', profile.city);
    }

    const { data } = await query;
    if (data) setGigs(data);
    setLoading(false);
  };

  const fetchFavorites = async () => {
    const { data } = await supabase
      .from('favorites')
      .select('gig_id')
      .eq('user_id', profile?.id);

    if (data) setFavorites(data.map(f => f.gig_id));
  };

  const fetchMyApplications = async () => {
    const { data } = await supabase
      .from('applications')
      .select('*, gigs(*, profiles:provider_id(full_name, workplace_phone, workplace_address))')
      .eq('worker_id', profile?.id);

    if (data) setMyApplications(data);
  };

  const fetchStats = async () => {
    if (!profile?.id) return;

    const { data: apps } = await supabase
      .from('applications')
      .select('status')
      .eq('worker_id', profile.id);

    if (apps) {
      const completedCount = apps.filter(a => a.status === 'completed').length;
      const activeCount = apps.filter(a => a.status === 'pending' || a.status === 'accepted').length;

      setStats({
        completed: completedCount,
        active: activeCount,
        rating: profile.rating_worker || 5.0,
        balance: (profile as any).balance || 0
      });
    }
  };

  const toggleFavorite = async (gigId: string) => {
    const isFav = favorites.includes(gigId);
    if (isFav) {
      await supabase.from('favorites').delete().eq('user_id', profile?.id).eq('gig_id', gigId);
      setFavorites(prev => prev.filter(id => id !== gigId));
    } else {
      await supabase.from('favorites').insert({ user_id: profile?.id, gig_id: gigId });
      setFavorites(prev => [...prev, gigId]);
    }
  };

  const handleApply = async (gigId: string) => {
    try {
      const { error } = await supabase
        .from('applications')
        .insert({
          gig_id: gigId,
          worker_id: profile?.id,
          status: 'pending'
        });

      if (error) throw error;

      alert('Application submitted successfully!');
      fetchMyApplications();
      fetchStats();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const addNotification = (message: string) => {
    setNotifications(prev => [{ id: Date.now(), message, read: false }, ...prev]);
  };

  const favoriteGigs = gigs.filter(g => favorites.includes(g.id));
  const appliedGigs = myApplications.map(app => ({
    ...app.gigs,
    appStatus: app.status,
    appId: app.id,
    provider: (app.gigs as any)?.profiles
  }));

  return (
    <div className="min-h-screen bg-mint-cream">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-mint-dark p-6 hidden lg:block">
        <div className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 bg-mint-orange rounded-lg flex items-center justify-center shadow-lg shadow-mint-orange/20">
            <span className="text-white font-bold">M</span>
          </div>
          <span className="font-bold text-xl">Mint Money</span>
        </div>

        <nav className="space-y-2">
          <NavItem active={activeTab === 'find'} onClick={() => setActiveTab('find')} icon={<Search className="w-5 h-5" />} label="Find GIGs" />
          <NavItem active={activeTab === 'favorites'} onClick={() => setActiveTab('favorites')} icon={<Heart className="w-5 h-5" />} label="Favorites" />
          <NavItem active={activeTab === 'my-gigs'} onClick={() => setActiveTab('my-gigs')} icon={<Briefcase className="w-5 h-5" />} label="My GIGs" />
          <NavItem active={activeTab === 'wallet'} onClick={() => setActiveTab('wallet')} icon={<Wallet className="w-5 h-5" />} label="Wallet" />
          <NavItem active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} icon={<TrendingUp className="w-5 h-5" />} label="Earnings" />
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <button onClick={signOut} className="w-full py-3 text-sm font-medium text-mint-dark/40 hover:text-rose-500 transition-colors flex items-center gap-2">
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 p-8">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-2xl font-bold text-mint-dark">Welcome back, {profile?.full_name}</h1>
            <div className="flex items-center gap-2 text-sm text-mint-dark/50 mt-1">
              <MapPin className="w-4 h-4" /> {profile?.city || 'Set your city'}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 bg-white border border-mint-dark rounded-xl flex items-center justify-center text-mint-dark/50 hover:bg-mint-cream transition-colors relative"
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-mint-orange rounded-full border-2 border-white" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border-2 border-mint-dark shadow-xl z-50 p-4"
                  >
                    <h3 className="font-bold mb-3">Notifications</h3>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-sm text-mint-dark/30 text-center py-4">No new notifications</p>
                      ) : (
                        notifications.map(n => (
                          <div key={n.id} className="text-sm p-3 bg-mint-blue/30 rounded-xl border border-mint-dark">
                            {n.message}
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="bg-white px-4 py-2 rounded-xl border border-mint-dark flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs text-mint-dark/40 uppercase font-bold tracking-wider">Balance</div>
                <div className="font-bold text-mint-orange">₹{stats.balance.toLocaleString()}</div>
              </div>
              <div className="w-10 h-10 bg-mint-orange/10 rounded-lg flex items-center justify-center text-mint-orange border border-mint-dark">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <StatCard label="GIGs Completed" value={stats.completed} icon={<CheckCircle2 className="w-5 h-5 text-mint-orange" />} color="bg-mint-blue/20" />
          <StatCard label="Active Applications" value={stats.active} icon={<Clock className="w-5 h-5 text-mint-orange" />} color="bg-mint-blue/20" />
          <StatCard label="Rating" value={`${stats.rating}/5`} icon={<StarIcon className="w-5 h-5 text-mint-orange" />} color="bg-mint-blue/20" />
        </div>

        {/* Main Content Areas */}
        <div className="bg-white rounded-[2rem] border border-mint-dark overflow-hidden shadow-sm">
          <div className="p-6 border-b border-mint-dark flex items-center justify-between gap-4">
            <h2 className="font-bold text-lg whitespace-nowrap">
              {activeTab === 'find' ? (filterMode === 'city' ? `GIGs in ${profile?.city || 'Your City'}` : 'GIGs in All Locations') :
                activeTab === 'favorites' ? 'Your Favorite GIGs' : 'Your Applications'}
            </h2>

            {activeTab === 'find' && (
              <div className="flex bg-mint-cream p-1 rounded-xl border border-mint-dark shrink-0">
                <button
                  onClick={() => setFilterMode('city')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterMode === 'city'
                    ? 'bg-mint-orange text-white shadow-sm'
                    : 'text-mint-dark/40 hover:text-mint-dark'
                    }`}
                >
                  Nearby
                </button>
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterMode === 'all'
                    ? 'bg-mint-orange text-white shadow-sm'
                    : 'text-mint-dark/40 hover:text-mint-dark'
                    }`}
                >
                  All Locations
                </button>
              </div>
            )}

            {activeTab !== 'find' && (
              <button className="text-sm font-medium text-mint-orange flex items-center gap-1">
                <Filter className="w-4 h-4" /> Filter
              </button>
            )}
          </div>

          <div className="divide-y divide-mint-dark">
            {activeTab === 'find' || activeTab === 'favorites' ? (
              (activeTab === 'find' ? gigs : favoriteGigs).length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-mint-blue/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-mint-dark">
                    <Search className="w-8 h-8 text-mint-orange" />
                  </div>
                  <h3 className="font-bold text-mint-dark mb-1">No GIGs found</h3>
                  <p className="text-sm text-mint-dark/40 max-w-xs mx-auto">
                    {loading ? 'Searching for opportunities...' :
                      activeTab === 'find'
                        ? (filterMode === 'city'
                          ? `We couldn't find any open GIGs in ${profile?.city || 'your city'} right now. Try switching to "All Locations".`
                          : 'No open GIGs found in any location yet.')
                        : 'You haven\'t favorited any GIGs yet.'}
                  </p>
                  {activeTab === 'find' && filterMode === 'city' && (
                    <button
                      onClick={() => setFilterMode('all')}
                      className="mt-6 px-6 py-2 bg-white border-2 border-mint-dark rounded-xl text-sm font-bold hover:bg-mint-cream transition-colors"
                    >
                      Show All Locations
                    </button>
                  )}
                </div>
              ) : (
                (activeTab === 'find' ? gigs : favoriteGigs).map(gig => (
                  <GigItem
                    key={gig.id}
                    gig={gig}
                    isFavorite={favorites.includes(gig.id)}
                    hasApplied={myApplications.some(a => a.gig_id === gig.id)}
                    onToggleFavorite={() => toggleFavorite(gig.id)}
                    onApply={() => handleApply(gig.id)}
                  />
                ))
              )
            ) : activeTab === 'my-gigs' ? (
              appliedGigs.length === 0 ? (
                <div className="p-12 text-center text-mint-dark/30">
                  You haven't applied to any GIGs yet.
                </div>
              ) : (
                appliedGigs.map(gig => (
                  <div key={gig.id} className="p-6 hover:bg-mint-cream/30 transition-colors border-b border-mint-dark last:border-0">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 bg-mint-blue/30 text-mint-dark rounded-xl flex items-center justify-center font-bold border border-mint-dark uppercase">
                          {gig.title[0]}
                        </div>
                        <div>
                          <h4 className="font-bold text-mint-dark">{gig.title}</h4>
                          <div className="text-sm text-mint-dark/50 flex items-center gap-3 mt-1">
                            <span>{gig.city}</span>
                            <span className="w-1 h-1 bg-mint-dark/10 rounded-full" />
                            <span className="font-bold text-mint-orange uppercase text-[10px]">{gig.pay_type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <div className={`font-bold uppercase tracking-widest text-[10px] py-1 px-3 border border-mint-dark rounded-full ${gig.appStatus === 'accepted' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                            gig.appStatus === 'rejected' ? 'bg-rose-100 text-rose-700 border-rose-200' :
                              'bg-mint-cream text-mint-dark'
                            }`}>
                            {gig.appStatus}
                          </div>
                          <div className="font-bold text-mint-orange mt-1">₹{Math.floor(gig.budget / gig.required_workers)}</div>
                        </div>
                      </div>
                    </div>

                    {gig.appStatus === 'accepted' && gig.provider && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Accepted Details</span>
                          <span className="px-2 py-0.5 bg-emerald-600 text-white text-[9px] font-bold rounded uppercase">Active Now</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-emerald-600/60 font-bold uppercase tracking-tighter mb-1">Provider</label>
                            <div className="flex items-center gap-2 text-sm font-bold text-mint-dark">
                              <Building2 className="w-4 h-4 text-emerald-600" />
                              {gig.provider.full_name}
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] text-emerald-600/60 font-bold uppercase tracking-tighter mb-1">Contact</label>
                            <div className="flex items-center gap-2 text-sm font-bold text-mint-dark">
                              <Phone className="w-4 h-4 text-emerald-600" />
                              {gig.provider.workplace_phone || 'N/A'}
                            </div>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] text-emerald-600/60 font-bold uppercase tracking-tighter mb-1">Workplace Address</label>
                          <div className="flex items-start gap-2 text-sm font-medium text-mint-dark">
                            <MapPin className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                            {gig.provider.workplace_address || 'N/A'}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                ))
              )
            ) : (
              <div className="p-12 text-center text-mint-dark/30 italic">
                {activeTab} feature coming soon...
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${active ? 'bg-mint-orange text-white shadow-lg shadow-mint-orange/20' : 'text-mint-dark/50 hover:bg-mint-cream'
        }`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ label, value, icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-mint-dark flex items-center gap-4">
      <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center border border-mint-dark`}>
        {icon}
      </div>
      <div>
        <div className="text-sm text-mint-dark/40 font-medium">{label}</div>
        <div className="text-2xl font-bold text-mint-dark">{value}</div>
      </div>
    </div>
  );
}

function GigItem({ gig, isFavorite, hasApplied, onToggleFavorite, onApply }: any) {
  return (
    <div className="p-6 hover:bg-mint-cream/30 transition-colors flex items-center justify-between group">
      <div className="flex gap-4">
        <div className="w-12 h-12 bg-mint-blue/30 text-mint-dark rounded-xl flex items-center justify-center font-bold border border-mint-dark uppercase">
          {gig.title[0]}
        </div>
        <div>
          <h4 className="font-bold text-mint-dark">{gig.title}</h4>
          <div className="text-sm text-mint-dark/50 flex items-center gap-3 mt-1">
            <span>{gig.city}</span>
            <span className="w-1 h-1 bg-mint-dark/10 rounded-full" />
            <span className="flex items-center gap-1 uppercase tracking-wider text-[10px] font-bold text-mint-orange">{gig.pay_type}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right mr-2">
          <div className="font-bold text-mint-dark text-lg">₹{Math.floor(gig.budget / gig.required_workers)}</div>
        </div>

        <div className="flex items-center gap-2">
          {hasApplied ? (
            <div className="px-6 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-sm font-bold border border-emerald-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Applied
            </div>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onApply();
              }}
              className="px-6 py-2 bg-mint-orange text-white rounded-xl text-sm font-bold border border-mint-dark hover:opacity-90 transition-all shadow-md shadow-mint-orange/10"
            >
              Apply Now
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            className={`p-2 rounded-xl transition-all border border-mint-dark ${isFavorite ? 'bg-mint-blue text-rose-500' : 'bg-mint-cream text-mint-dark/20 hover:text-rose-500'
              }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
