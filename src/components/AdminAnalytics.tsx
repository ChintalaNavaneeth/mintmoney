import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Briefcase, 
  DollarSign,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

const data = [
  { name: 'Jan', gtv: 4000, revenue: 2400 },
  { name: 'Feb', gtv: 3000, revenue: 1398 },
  { name: 'Mar', gtv: 2000, revenue: 9800 },
  { name: 'Apr', gtv: 2780, revenue: 3908 },
  { name: 'May', gtv: 1890, revenue: 4800 },
  { name: 'Jun', gtv: 2390, revenue: 3800 },
];

export default function AdminAnalytics() {
  return (
    <div className="min-h-screen bg-mint-cream p-8">
      <header className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-mint-dark">Platform Analytics</h1>
          <p className="text-mint-dark/50 mt-1">Real-time performance metrics for Mint Money</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-white border border-mint-dark/5 px-4 py-2 rounded-xl text-sm font-medium text-mint-dark hover:bg-mint-cream transition-colors">Export CSV</button>
          <button className="bg-mint-orange text-white px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-all shadow-md shadow-mint-orange/20">Refresh Data</button>
        </div>
      </header>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <KPICard label="Total GTV" value="₹4.2M" change="+12.5%" positive={true} icon={<DollarSign className="w-5 h-5" />} />
        <KPICard label="Active Workers" value="12,450" change="+5.2%" positive={true} icon={<Users className="w-5 h-5" />} />
        <KPICard label="Fill Rate" value="88.4%" change="-2.1%" positive={false} icon={<Briefcase className="w-5 h-5" />} />
        <KPICard label="Dispute Ratio" value="0.4%" change="-0.1%" positive={true} icon={<AlertCircle className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Revenue Chart */}
        <div className="bg-white p-8 rounded-[2rem] border border-mint-dark/5 shadow-sm">
          <h3 className="text-lg font-bold mb-6 text-mint-dark">Revenue Growth</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FA8112" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#FA8112" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#222222', opacity: 0.4}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#222222', opacity: 0.4}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#FA8112" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GTV Chart */}
        <div className="bg-white p-8 rounded-[2rem] border border-mint-dark/5 shadow-sm">
          <h3 className="text-lg font-bold mb-6 text-mint-dark">Gross Transaction Value</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#222222', opacity: 0.4}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#222222', opacity: 0.4}} />
                <Tooltip 
                  cursor={{fill: '#f9fafb'}}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="gtv" fill="#FAD3E1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({ label, value, change, positive, icon }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-mint-dark/5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 bg-mint-cream rounded-xl flex items-center justify-center text-mint-orange">
          {icon}
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold ${positive ? 'text-emerald-600' : 'text-rose-600'}`}>
          {change} {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
        </div>
      </div>
      <div className="text-sm text-mint-dark/40 font-medium mb-1">{label}</div>
      <div className="text-2xl font-bold text-mint-dark">{value}</div>
    </div>
  );
}
