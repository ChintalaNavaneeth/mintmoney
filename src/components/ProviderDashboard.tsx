import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase, Gig } from '../services/supabase';
import {
  Plus,
  Briefcase,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Edit2,
  Trash2,
  X,
  LayoutDashboard,
  Settings,
  Upload,
  Camera,
  MapPin,
  Phone,
  Building2,
  FileText,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ProviderDashboard() {
  const { profile, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGig, setEditingGig] = useState<Gig | null>(null);
  const [formData, setGigFormData] = useState({
    title: '',
    budget: '',
    pay_type: 'hourly',
    description: '',
    required_workers: '1'
  });

  useEffect(() => {
    if (profile?.id) {
      fetchGigs();
      fetchApplicants();

      // Subscribe to application updates
      const appsChannel = supabase
        .channel('provider-apps')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'applications' },
          () => {
            console.log('Real-time application update received!');
            fetchApplicants();
            fetchGigs();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(appsChannel);
      };
    }
  }, [profile?.id]);

  const fetchGigs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('gigs')
      .select('*, applications(status)')
      .eq('provider_id', profile?.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setGigs(data);
    }
    setLoading(false);
  };

  const fetchApplicants = async () => {
    console.log('Fetching applicants for provider:', profile?.id);
    const { data, error } = await supabase
      .from('applications')
      .select('*, profiles:worker_id(*), gigs:gig_id(*)')
      .eq('gigs.provider_id', profile?.id);

    if (error) {
      console.error('Fetch applicants error:', error);
    }

    if (data) {
      console.log('Applicants data:', data);
      // Filter out any results where gigs might be null due to inner join quirks or RLS
      const filtered = data.filter((a: any) => a.gigs !== null);
      console.log('Filtered applicants:', filtered);
      setApplicants(filtered);
    }
  };

  const handleSaveGig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const gigData = {
        provider_id: profile?.id,
        city: profile?.city || 'Default City',
        title: formData.title,
        budget: parseFloat(formData.budget),
        pay_type: formData.pay_type,
        description: formData.description,
        required_workers: parseInt(formData.required_workers),
        status: 'open'
      };

      if (editingGig) {
        const { error } = await supabase
          .from('gigs')
          .update(gigData)
          .eq('id', editingGig.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('gigs')
          .insert(gigData);
        if (error) throw error;
      }

      setIsModalOpen(false);
      setEditingGig(null);
      setGigFormData({ title: '', budget: '', pay_type: 'hourly', description: '', required_workers: '1' });
      fetchGigs();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationStatus = async (applicationId: string, gigId: string, status: string) => {
    try {
      setActionLoading(true);
      console.log(`Updating application ${applicationId} to ${status} for gig ${gigId}`);

      if (!gigId) {
        throw new Error("GIG ID is missing. Please refresh and try again.");
      }

      // 1. Update application status
      const { error: appError } = await supabase
        .from('applications')
        .update({ status })
        .eq('id', applicationId);

      if (appError) throw appError;

      // 2. If accepted, check if gig is now full
      if (status === 'accepted') {
        const { data: acceptedApps, error: countError } = await supabase
          .from('applications')
          .select('id')
          .eq('gig_id', gigId)
          .eq('status', 'accepted');

        if (countError) throw countError;

        const { data: gig, error: gigError } = await supabase
          .from('gigs')
          .select('required_workers')
          .eq('id', gigId)
          .single();

        if (gigError) throw gigError;

        if (acceptedApps && acceptedApps.length >= gig.required_workers) {
          const { error: updateGigError } = await supabase
            .from('gigs')
            .update({ status: 'in_progress' })
            .eq('id', gigId);

          if (updateGigError) throw updateGigError;
          addNotification('GIG is now In Progress!');
        }
      }

      await Promise.all([fetchApplicants(), fetchGigs()]);
    } catch (error: any) {
      console.error('Action error:', error);
      alert(error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const addNotification = (message: string) => {
    console.log('Notification:', message);
    // Future: Add to a local notifications state
  };

  const handleCancelGig = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this gig?')) return;

    const { error } = await supabase
      .from('gigs')
      .update({ status: 'cancelled' })
      .eq('id', id);

    if (!error) fetchGigs();
  };

  if (!profile) return null;

  if (profile.verification_status === 'none' || profile.verification_status === 'rejected') {
    return <VerificationForm profile={profile} onSubmitted={fetchGigs} />;
  }

  if (profile.verification_status === 'pending') {
    return (
      <div className="min-h-screen bg-mint-cream flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[3rem] p-12 max-w-lg w-full text-center shadow-2xl border-4 border-mint-dark"
        >
          <div className="w-24 h-24 bg-mint-blue rounded-full flex items-center justify-center mx-auto mb-8 border-2 border-mint-dark">
            <Clock className="w-12 h-12 text-mint-dark animate-pulse" />
          </div>
          <h1 className="text-3xl font-bold text-mint-dark mb-4">Verification Pending</h1>
          <p className="text-mint-dark/50 leading-relaxed mb-8">
            Your workplace details have been submitted. A verifier will manually check your details.
            You'll be able to post GIGs once your profile is verified.
          </p>
          <button onClick={signOut} className="text-mint-orange font-bold hover:underline">Sign Out</button>
        </motion.div>
      </div>
    );
  }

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
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard className="w-5 h-5" />} label="Dashboard" />
          <NavItem active={activeTab === 'applicants'} onClick={() => setActiveTab('applicants')} icon={<Users className="w-5 h-5" />} label="Applicants" />
          <NavItem active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings className="w-5 h-5" />} label="Settings" />
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <button onClick={signOut} className="w-full py-3 text-sm font-medium text-mint-dark/40 hover:text-rose-500 transition-colors flex items-center gap-2">
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 p-8">
        {activeTab === 'dashboard' ?
          <>
            <header className="flex items-center justify-between mb-10">
              <div>
                <h1 className="text-2xl font-bold text-mint-dark">Provider Console</h1>
                <p className="text-sm text-mint-dark/50 mt-1">Manage your active GIGs and hiring</p>
              </div>
              <button
                onClick={() => {
                  setGigFormData({ title: '', budget: '', pay_type: 'hourly', description: '', required_workers: '1' });
                  setEditingGig(null);
                  setIsModalOpen(true);
                }}
                className="bg-mint-orange text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-mint-orange/20"
              >
                <Plus className="w-5 h-5" /> Post New GIG
              </button>
            </header>

            {/* GIG Management List */}
            <div className="bg-white rounded-[2rem] border border-mint-dark overflow-hidden shadow-sm">
              <div className="p-6 border-b border-mint-dark flex items-center justify-between">
                <h2 className="font-bold text-lg">Your GIGs</h2>
              </div>

              {loading ? (
                <div className="p-12 text-center text-mint-dark/30">Loading your GIGs...</div>
              ) : gigs.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-mint-cream rounded-full flex items-center justify-center mx-auto mb-4 border border-mint-dark">
                    <Briefcase className="w-8 h-8 text-mint-dark/20" />
                  </div>
                  <h3 className="font-bold text-mint-dark">No GIGs posted yet</h3>
                  <p className="text-mint-dark/50 text-sm mt-1">Start by posting your first GIG to hire local talent.</p>
                </div>
              ) : (
                <div className="divide-y divide-mint-dark">
                  {gigs.map((gig: any) => {
                    const acceptedCount = (gig.applications as any[])?.filter(a => a.status === 'accepted').length || 0;
                    const isFull = acceptedCount >= gig.required_workers;

                    return (
                      <div key={gig.id} className="p-6 hover:bg-mint-cream/30 transition-colors flex items-center justify-between">
                        <div className="flex gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold border border-mint-dark ${gig.status === 'open' ? 'bg-emerald-50 text-emerald-600' :
                            gig.status === 'in_progress' ? 'bg-blue-50 text-blue-600' :
                              'bg-mint-cream text-mint-dark/20'
                            }`}>
                            {gig.status === 'open' ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                          </div>
                          <div>
                            <h4 className="font-bold text-mint-dark">{gig.title}</h4>
                            <div className="text-sm text-mint-dark/50 flex items-center gap-3 mt-1">
                              <span className={`flex items-center gap-1 uppercase tracking-wider text-[10px] font-bold ${isFull ? 'text-blue-600' : 'text-mint-orange'
                                }`}>
                                {gig.status.replace('_', ' ')}
                              </span>
                              <span className="w-1 h-1 bg-mint-dark/10 rounded-full" />
                              <span className={`flex items-center gap-1 font-bold ${isFull ? 'text-emerald-600' : ''}`}>
                                <Users className="w-3 h-3" /> {acceptedCount}/{gig.required_workers} workers
                              </span>
                              <span className="w-1 h-1 bg-mint-dark/10 rounded-full" />
                              <span className="flex items-center gap-1 font-medium text-mint-dark">₹{gig.budget} ({gig.pay_type})</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {gig.status === 'open' && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingGig(gig);
                                  setGigFormData({
                                    title: gig.title,
                                    budget: gig.budget.toString(),
                                    pay_type: gig.pay_type,
                                    description: gig.description,
                                    required_workers: gig.required_workers.toString()
                                  });
                                  setIsModalOpen(true);
                                }}
                                className="p-2 hover:bg-mint-blue/30 text-mint-dark rounded-lg transition-colors border border-transparent hover:border-mint-dark"
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleCancelGig(gig.id)}
                                className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors border border-transparent hover:border-rose-600"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </>
                          )}
                          <button className="p-2 hover:bg-mint-cream text-mint-dark/20 rounded-lg transition-colors">
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
          : activeTab === 'applicants' ?
            <>
              <header className="mb-10">
                <h1 className="text-2xl font-bold text-mint-dark">Applicants</h1>
                <p className="text-sm text-mint-dark/50 mt-1">Review and manage candidates for your GIGs</p>
              </header>

              <div className="bg-white rounded-[2rem] border border-mint-dark overflow-hidden shadow-sm">
                {applicants.length === 0 ? (
                  <div className="p-12 text-center text-mint-dark/30">No applications yet.</div>
                ) : (
                  <div className="divide-y divide-mint-dark">
                    {applicants.map((app: any) => (
                      <div key={app.id} className="p-6 flex items-center justify-between">
                        <div className="flex gap-4">
                          <div className="w-12 h-12 bg-mint-cream rounded-xl flex items-center justify-center border border-mint-dark">
                            <Users className="w-6 h-6 text-mint-dark/40" />
                          </div>
                          <div>
                            <h4 className="font-bold text-mint-dark">{app.profiles?.full_name}</h4>
                            <p className="text-sm text-mint-dark/50">Applied for: <span className="font-bold">{app.gigs?.title}</span></p>
                            <div className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${app.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' :
                              app.status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                              {app.status}
                            </div>
                          </div>
                        </div>
                        {app.status === 'pending' && (
                          <div className="flex gap-2">
                            <button
                              disabled={actionLoading}
                              onClick={() => handleApplicationStatus(app.id, app.gig_id, 'rejected')}
                              className="px-4 py-2 border border-mint-dark rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
                            >
                              Reject
                            </button>
                            <button
                              disabled={actionLoading}
                              onClick={() => handleApplicationStatus(app.id, app.gig_id, 'accepted')}
                              className="px-4 py-2 bg-mint-orange text-white rounded-xl text-sm font-bold border border-mint-dark hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-2"
                            >
                              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Accept'}
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
            :
            <div className="p-20 text-center text-mint-dark/30 italic">Settings integration coming soon...</div>
        }
      </main>

      {/* Post/Edit GIG Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-mint-dark/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] p-8 max-w-xl w-full shadow-2xl relative border-4 border-mint-dark"
            >
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingGig(null);
                }}
                className="absolute top-6 right-6 p-2 hover:bg-mint-cream rounded-full transition-colors border border-mint-dark"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-2xl font-bold mb-6 text-mint-dark">{editingGig ? 'Edit GIG' : 'Post New GIG'}</h2>

              <form className="space-y-4" onSubmit={handleSaveGig}>
                <div>
                  <label className="block text-sm font-bold text-mint-dark/60 mb-1">GIG Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={e => setGigFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-mint-dark focus:border-mint-orange outline-none transition-all"
                    placeholder="e.g. Warehouse Assistant"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-mint-dark/60 mb-1">Budget (₹)</label>
                    <input
                      type="number"
                      required
                      value={formData.budget}
                      onChange={e => setGigFormData({ ...formData, budget: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-mint-dark focus:border-mint-orange outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-mint-dark/60 mb-1">Pay Type</label>
                    <select
                      value={formData.pay_type}
                      onChange={e => setGigFormData({ ...formData, pay_type: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-mint-dark focus:border-mint-orange outline-none transition-all bg-white"
                    >
                      <option value="hourly">Hourly</option>
                      <option value="daily">Daily</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-mint-dark/60 mb-1">Number of Workers Needed</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.required_workers}
                    onChange={e => setGigFormData({ ...formData, required_workers: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-mint-dark focus:border-mint-orange outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-mint-dark/60 mb-1">Description</label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={e => setGigFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-mint-dark focus:border-mint-orange outline-none transition-all h-32"
                    placeholder="Describe the role and requirements..."
                  />
                </div>

                <button
                  disabled={loading}
                  className="w-full bg-mint-orange text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all mt-4 shadow-lg shadow-mint-orange/20 border border-mint-dark flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingGig ? 'Update GIG' : 'Post GIG')}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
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

function VerificationForm({ profile, onSubmitted }: { profile: any, onSubmitted: () => void }) {
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    category: '',
    location: ''
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const imageUrls: string[] = [];

      // Upload images to storage
      for (const image of images) {
        const fileExt = image.name.split('.').pop();
        const fileName = `${profile.id}/${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('workplace-images')
          .upload(fileName, image);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('workplace-images')
          .getPublicUrl(fileName);

        imageUrls.push(publicUrl);
      }

      // Update profile with verification data
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          verification_status: 'pending',
          workplace_name: formData.name,
          workplace_phone: formData.phone,
          workplace_address: formData.address,
          workplace_category: formData.category,
          workplace_location: formData.location,
          workplace_images: imageUrls
        })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      // Refresh state
      window.location.reload();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mint-cream p-6 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl border-4 border-mint-dark"
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-mint-dark">Workplace Verification</h1>
          <p className="text-mint-dark/50 mt-2">Please provide details about your workplace to start posting GIGs.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Workplace Name</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all"
                placeholder="Business Ltd."
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Phone Number</label>
              <input
                required
                type="tel"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Business Category</label>
            <select
              required
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all bg-white"
            >
              <option value="">Select Category</option>
              <option value="retail">Retail/Shop</option>
              <option value="warehouse">Warehouse/Logistics</option>
              <option value="hospitality">Hospitality/Hotel</option>
              <option value="office">Office/Business</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Full Address</label>
            <textarea
              required
              value={formData.address}
              onChange={e => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all h-24 resize-none"
              placeholder="Building name, Street, Area, City..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Location Pin</label>
            <div className="flex gap-2">
              <input
                required
                type="text"
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
                className="flex-1 px-5 py-4 rounded-2xl border-2 border-mint-dark focus:border-mint-orange outline-none transition-all"
                placeholder="Lat, Long"
              />
              <button
                type="button"
                onClick={handleLocationRequest}
                className="px-6 py-4 bg-mint-blue text-mint-dark rounded-2xl border-2 border-mint-dark hover:bg-white transition-all shadow-md"
              >
                <MapPin className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-mint-dark/40 uppercase tracking-widest mb-2 ml-1">Workplace Pictures</label>
            <div className="relative group">
              <input
                type="file"
                multiple
                onChange={handleImageChange}
                accept="image/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-full px-5 py-8 rounded-2xl border-2 border-dashed border-mint-dark/20 group-hover:border-mint-orange transition-all flex flex-col items-center justify-center gap-2 bg-mint-cream/30">
                <Upload className="w-8 h-8 text-mint-dark/30 group-hover:text-mint-orange" />
                <span className="text-sm font-bold text-mint-dark/50">
                  {images.length > 0 ? `${images.length} images selected` : 'Click to upload or drag & drop'}
                </span>
                <span className="text-[10px] uppercase tracking-widest font-bold text-mint-dark/30">Max 5MB per image</span>
              </div>
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full bg-mint-orange text-white py-5 rounded-[1.5rem] font-bold hover:opacity-90 transition-all shadow-lg shadow-mint-orange/20 border-2 border-mint-dark flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Submit for Verification'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
