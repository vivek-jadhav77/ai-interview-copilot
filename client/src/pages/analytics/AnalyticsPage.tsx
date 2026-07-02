import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '@/services/api';
import { UserStats } from '@/types/api.types';
import { CardSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { capitalizeFirst, getScoreColor, formatDate } from '@/utils/helpers';
import { BarChart3, TrendingUp, Target, Clock } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  Cell, LineChart, Line, Legend
} from 'recharts';

export default function AnalyticsPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['user-stats'],
    queryFn: async () => {
      const { data } = await api.get('/users/me/stats');
      return data.data as UserStats;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 shimmer rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map(i => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  const chartData = (stats?.recent || []).map(r => ({
    date: formatDate(r.date, 'short'),
    score: r.score,
    type: capitalizeFirst(r.type),
  }));

  const typeData = (stats?.typePerformance || []).map(t => ({
    type: capitalizeFirst(t.type).slice(0, 12),
    avg: Math.round(t.averageScore),
    count: t.count,
  }));

  const radarData = (stats?.typePerformance || []).slice(0, 8).map(t => ({
    subject: capitalizeFirst(t.type),
    score: Math.round(t.averageScore),
  }));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1 text-foreground">Analytics</h1>
        <p className="text-muted-foreground text-sm">Deep dive into your interview performance trends</p>
      </motion.div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Interviews', value: stats?.totalInterviews || 0, icon: BarChart3 },
          { label: 'Average Score', value: `${stats?.averageScore || 0}%`, icon: Target },
          { label: 'Current Streak', value: `${stats?.streak || 0} 🔥`, icon: TrendingUp },
          { label: 'Topics Covered', value: stats?.typePerformance.length || 0, icon: Clock },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="app-card p-5"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center mb-3">
              <stat.icon className="w-5 h-5 text-primary" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {chartData.length === 0 ? (
        <EmptyState icon={BarChart3} title="No data yet" description="Complete interviews to unlock your analytics dashboard." />
      ) : (
        <div className="space-y-6">
          {/* Score over time */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="app-card p-6">
            <h2 className="font-semibold mb-4 text-foreground">Score Trend</h2>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94A3B8' }} stroke="rgba(255,255,255,0.1)" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip contentStyle={{ background: '#0D1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', fontSize: '12px', color: '#F8FAFC' }} />
                <Area type="monotone" dataKey="score" stroke="#6366F1" fill="url(#scoreGrad)" strokeWidth={2.5} dot={{ r: 4, fill: '#6366F1', stroke: '#161B22', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* By type */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="app-card p-6">
              <h2 className="font-semibold mb-4 text-foreground">Performance by Type</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={typeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="type" tick={{ fontSize: 10, fill: '#94A3B8' }} stroke="rgba(255,255,255,0.1)" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} stroke="rgba(255,255,255,0.1)" />
                  <Tooltip contentStyle={{ background: '#0D1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', fontSize: '12px', color: '#F8FAFC' }} />
                  <Bar dataKey="avg" radius={[6, 6, 0, 0]}>
                    {typeData.map((entry, i) => (
                      <Cell key={i} fill={entry.avg >= 80 ? '#10B981' : entry.avg >= 60 ? '#EAB308' : entry.avg >= 40 ? '#F97316' : '#EF4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Radar */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="app-card p-6">
              <h2 className="font-semibold mb-4 text-foreground">Skill Coverage</h2>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Radar dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Type breakdown table */}
          {typeData.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="app-card p-6">
              <h2 className="font-semibold mb-4 text-foreground">Detailed Breakdown</h2>
              <div className="space-y-3">
                {(stats?.typePerformance || []).sort((a, b) => b.averageScore - a.averageScore).map((t) => (
                  <div key={t.type} className="flex items-center gap-4">
                    <span className="text-sm w-28 flex-shrink-0 capitalize text-foreground">{t.type.replace('-', ' ')}</span>
                    <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${t.averageScore}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className={`h-full rounded-full ${t.averageScore >= 80 ? 'bg-emerald-500' : t.averageScore >= 60 ? 'bg-yellow-500' : t.averageScore >= 40 ? 'bg-orange-500' : 'bg-red-500'}`}
                      />
                    </div>
                    <span className={`text-sm font-bold w-12 text-right ${getScoreColor(t.averageScore)}`}>{Math.round(t.averageScore)}%</span>
                    <span className="text-xs text-muted-foreground w-16 text-right">{t.count} interview{t.count !== 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
