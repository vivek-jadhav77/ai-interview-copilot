import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '@/services/api';
import { CardSkeleton } from '@/components/common/Skeleton';
import { Users, BarChart3, Activity, ShieldCheck } from 'lucide-react';
import { formatDate } from '@/utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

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
    <div className="space-y-4">
      {[0, 1, 2, 3].map(i => <CardSkeleton key={i} />)}
    </div>
  );

  const activityData = (data?.dailyActivity || []).slice(-14).map((d: any) => ({
    date: d._id.slice(5),
    count: d.count,
  }));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <h1 className="text-2xl font-bold">Admin Panel</h1>
        </div>
        <p className="text-muted-foreground text-sm">Platform-wide statistics and user management</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: data?.totalUsers, icon: Users, color: 'bg-primary' },
          { label: 'Total Interviews', value: data?.totalInterviews, icon: BarChart3, color: 'bg-emerald-500' },
          { label: 'Completed', value: data?.completedInterviews, icon: Activity, color: 'bg-blue-500' },
          { label: 'Avg Score', value: data?.scoreStats?.avg ? `${Math.round(data.scoreStats.avg)}%` : '—', icon: BarChart3, color: 'bg-violet-500' },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-5">
            <div className={`w-9 h-9 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold">{stat.value ?? '—'}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Activity chart */}
      {activityData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Daily Interview Activity (Last 14 Days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '0.75rem', fontSize: '12px' }} />
              <Bar dataKey="count" fill="hsl(243, 75%, 59%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Users table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass rounded-2xl p-6">
        <h2 className="font-semibold mb-4">Recent Users</h2>
        {usersLoading ? <CardSkeleton /> : (
          <div className="space-y-3">
            {(usersData?.users || []).map((u: any, i: number) => (
              <div key={u._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-accent transition-colors">
                <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {u.name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{u.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-muted-foreground">{formatDate(u.createdAt, 'short')}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded capitalize ${u.role === 'admin' ? 'text-primary' : 'text-muted-foreground'}`}>{u.role}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
