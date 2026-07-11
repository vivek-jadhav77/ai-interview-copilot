import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '@/services/api';
import { CardSkeleton } from '@/components/common/Skeleton';
import { Users, BarChart3, Activity, ShieldCheck } from 'lucide-react';
import { formatDate } from '@/utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/* ── Common chart styles ─────────────────────────────────────────── */
const TOOLTIP_STYLE = {
  background: '#ffffff',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  color: '#0F172A',
  fontSize: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  fontWeight: 500,
};
const AXIS_PROPS = { fontSize: 11, fill: '#64748B', fontWeight: 500 };
const GRID_COLOR = '#F1F5F9';
const AXIS_LINE  = '#E5E7EB';

export default function AdminPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/stats');
      return data.data;
    },
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users', { params: { limit: 10 } });
      return data.data;
    },
  });

  if (isLoading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[0, 1, 2, 3].map(i => <CardSkeleton key={i} />)}
      </div>
    </div>
  );

  const activityData = (data?.dailyActivity || []).slice(-14).map((d: any) => ({
    date: d._id.slice(5),
    count: d.count,
  }));

  return (
    <div className="space-y-6 pb-10">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-5 h-5 text-blue-600" />
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Panel</h1>
        </div>
        <p className="text-slate-500 font-medium text-sm">Platform-wide statistics and user management</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: 'Total Users', value: data?.totalUsers, icon: Users, color: 'bg-blue-50 text-blue-600 border-blue-100' },
          { label: 'Total Interviews', value: data?.totalInterviews, icon: BarChart3, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
          { label: 'Completed', value: data?.completedInterviews, icon: Activity, color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
          { label: 'Avg Score', value: data?.scoreStats?.avg ? `${Math.round(data.scoreStats.avg)}%` : '—', icon: BarChart3, color: 'bg-violet-50 text-violet-600 border-violet-100' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className={`w-10 h-10 rounded-lg border shadow-sm flex items-center justify-center mb-4 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight mb-1">{stat.value ?? '—'}</p>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Activity chart */}
      {activityData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-6 tracking-tight">Daily Interview Activity (Last 14 Days)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
              <XAxis dataKey="date" tick={AXIS_PROPS} stroke={AXIS_LINE} />
              <YAxis tick={AXIS_PROPS} stroke={AXIS_LINE} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{fill: '#F8FAFC'}} />
              <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Users table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-6 tracking-tight">Recent Users</h2>
        {usersLoading ? <CardSkeleton /> : (
          <div className="space-y-3">
            {(usersData?.users || []).map((u: any) => (
              <div key={u._id} className="flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-gray-100 bg-slate-50/50">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 text-sm font-bold flex-shrink-0 shadow-sm">
                  {u.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                  <p className="text-xs font-medium text-slate-500 truncate">{u.email}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-medium text-slate-400 mb-1">{formatDate(u.createdAt, 'short')}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide border ${u.role === 'admin' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{u.role}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
