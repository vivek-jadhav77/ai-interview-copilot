import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { UserStats } from '@/types/api.types';
import { CardSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { capitalizeFirst, getScoreColor, formatDate } from '@/utils/helpers';
import { BarChart3, TrendingUp, Target, Clock } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Cell
} from 'recharts';
import { motion } from 'framer-motion';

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

const barFill = (score: number) =>
  score >= 80 ? '#16A34A' :
  score >= 60 ? '#D97706' :
  score >= 40 ? '#EA580C' : '#DC2626';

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
        <div className="h-7 w-40 skeleton rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  const chartData = (stats?.recent || []).map((r) => ({
    date:  formatDate(r.date, 'short'),
    score: r.score,
    type:  capitalizeFirst(r.type),
  }));

  const typeData = (stats?.typePerformance || []).map((t) => ({
    type:  capitalizeFirst(t.type).slice(0, 12),
    avg:   Math.round(t.averageScore),
    count: t.count,
  }));

  const radarData = (stats?.typePerformance || []).slice(0, 8).map((t) => ({
    subject: capitalizeFirst(t.type),
    score:   Math.round(t.averageScore),
  }));

  return (
    <div className="space-y-6 pb-10">

      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Analytics</h1>
        <p className="text-sm font-medium text-slate-500 mt-1">Deep dive into your interview performance and trends.</p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: 'Total Interviews', value: stats?.totalInterviews || 0,      icon: BarChart3,   iconClass: 'bg-blue-50 text-blue-600 border-blue-100' },
          { label: 'Average Score',    value: `${stats?.averageScore || 0}%`,   icon: Target,      iconClass: 'bg-green-50 text-green-600 border-green-100' },
          { label: 'Current Streak',   value: `${stats?.streak || 0} 🔥`,      icon: TrendingUp,  iconClass: 'bg-amber-50 text-amber-600 border-amber-100' },
          { label: 'Topics Covered',   value: stats?.typePerformance.length || 0, icon: Clock,    iconClass: 'bg-violet-50 text-violet-600 border-violet-100' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl border border-gray-200 shadow-sm p-6"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 border shadow-sm ${stat.iconClass}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight mb-1">{stat.value}</p>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {chartData.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
          <EmptyState
            icon={BarChart3}
            title="No data yet"
            description="Complete interviews to unlock your analytics dashboard."
          />
        </div>
      ) : (
        <div className="space-y-6">

          {/* Score over time */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-6 tracking-tight">Score Trend</h2>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
                <XAxis dataKey="date" tick={AXIS_PROPS} stroke={AXIS_LINE} />
                <YAxis domain={[0, 100]} tick={AXIS_PROPS} stroke={AXIS_LINE} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#2563EB"
                  fill="url(#scoreGrad)"
                  strokeWidth={2}
                  dot={{ r: 4, fill: '#ffffff', stroke: '#2563EB', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#2563EB', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* By type bar chart */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-base font-semibold text-slate-900 mb-6 tracking-tight">Performance by Type</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={typeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} />
                  <XAxis dataKey="type" tick={AXIS_PROPS} stroke={AXIS_LINE} />
                  <YAxis domain={[0, 100]} tick={AXIS_PROPS} stroke={AXIS_LINE} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{fill: '#F8FAFC'}} />
                  <Bar dataKey="avg" radius={[4, 4, 0, 0]} barSize={32}>
                    {typeData.map((entry, i) => (
                      <Cell key={i} fill={barFill(entry.avg)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Radar */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-base font-semibold text-slate-900 mb-6 tracking-tight">Skill Coverage</h2>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke={GRID_COLOR} />
                  <PolarAngleAxis dataKey="subject" tick={AXIS_PROPS} />
                  <Radar dataKey="score" stroke="#2563EB" fill="#3B82F6" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed breakdown */}
          {typeData.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-base font-semibold text-slate-900 mb-6 tracking-tight">Detailed Breakdown</h2>
              <div className="space-y-4">
                {(stats?.typePerformance || [])
                  .sort((a, b) => b.averageScore - a.averageScore)
                  .map((t) => (
                  <div key={t.type} className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-xl border border-gray-100">
                    <span className="text-sm font-semibold w-32 flex-shrink-0 capitalize text-slate-800">
                      {t.type.replace('-', ' ')}
                    </span>
                    <div className="flex-1 h-2.5 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${t.averageScore}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${
                          t.averageScore >= 80 ? 'bg-green-500' :
                          t.averageScore >= 60 ? 'bg-amber-500' :
                          t.averageScore >= 40 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                      />
                    </div>
                    <span className={`text-base font-bold w-14 text-right tabular-nums tracking-tight ${getScoreColor(t.averageScore)}`}>
                      {Math.round(t.averageScore)}%
                    </span>
                    <span className="text-xs font-medium text-slate-500 w-24 text-right flex-shrink-0 bg-white border border-gray-200 px-2 py-1 rounded-md">
                      {t.count} session{t.count !== 1 ? 's' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
