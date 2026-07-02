import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { formatDate, formatDuration, getScoreColor, getScoreLabel, capitalizeFirst } from '@/utils/helpers';
import { CardSkeleton, TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Play, TrendingUp, Clock, Target, Zap, ArrowRight,
  FileText, Plus, History, BarChart3
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend
} from 'recharts';
import { Interview, UserStats } from '@/types/api.types';

const StatCard = ({ icon: Icon, label, value, sub, color, delay }: any) => {
  // Map old tailwind colors to unified dark premium look with tints
  const colorMap: Record<string, string> = {
    'bg-primary': 'text-primary bg-primary/10 border-primary/20 shadow-[0_0_15px_rgba(99,102,241,0.15)]',
    'bg-emerald-500': 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]',
    'bg-orange-500': 'text-orange-400 bg-orange-500/10 border-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.1)]',
    'bg-violet-500': 'text-violet-400 bg-violet-500/10 border-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.1)]',
  };
  const badgeStyle = colorMap[color] || 'text-primary bg-primary/10 border-primary/20';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="app-card app-card-hover p-6 group"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ${badgeStyle}`}>
          <Icon className="w-5 h-5" />
        </div>
        {sub && <span className="text-xs font-medium px-2 py-1 rounded-md bg-white/5 text-muted-foreground">{sub}</span>}
      </div>
      <p className="text-2xl font-bold mb-1 text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </motion.div>
  );
};

const DifficultyBadge = ({ difficulty }: { difficulty: string }) => {
  return (
    <span className={`difficulty-${difficulty}`}>
      {capitalizeFirst(difficulty)}
    </span>
  );
};

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['user-stats'],
    queryFn: async () => {
      const { data } = await api.get('/users/me/stats');
      return data.data as UserStats;
    },
  });

  const { data: interviewsData, isLoading: interviewsLoading } = useQuery({
    queryKey: ['interviews', { page: 1, limit: 5 }],
    queryFn: async () => {
      const { data } = await api.get('/interviews', { params: { limit: 5, status: 'completed' } });
      return data.data.interviews as Interview[];
    },
  });

  const chartData = statsData?.recent.map((r, i) => ({
    name: formatDate(r.date, 'short'),
    score: r.score || 0,
    interview: i + 1,
  })) || [];

  const radarData = statsData?.typePerformance.slice(0, 6).map(p => ({
    subject: capitalizeFirst(p.type),
    score: p.averageScore,
    fullMark: 100,
  })) || [];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {statsData?.totalInterviews === 0
              ? "You haven't taken any interviews yet. Start your first one!"
              : `You've completed ${statsData?.totalInterviews} interview${statsData?.totalInterviews !== 1 ? 's' : ''}. Keep going!`}
          </p>
        </div>
        <button
          onClick={() => navigate('/interview/setup')}
          className="btn-primary whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Interview
        </button>
      </motion.div>

      {/* Streak banner */}
      {(user?.streak || 0) >= 3 && (
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="app-card px-5 py-4 border-orange-500/20 bg-orange-500/5 flex items-center gap-4 shadow-[0_4px_20px_rgba(249,115,22,0.05)]"
        >
          <span className="text-3xl">🔥</span>
          <div>
            <p className="font-semibold text-sm text-orange-400">{user?.streak}-day streak!</p>
            <p className="text-xs text-muted-foreground mt-0.5">You're on fire! Keep practicing daily to maintain your streak.</p>
          </div>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard icon={Play} label="Total Interviews" value={statsData?.totalInterviews || 0}
              color="bg-primary" delay={0} />
            <StatCard icon={Target} label="Average Score" value={`${statsData?.averageScore || 0}%`}
              sub={getScoreLabel(statsData?.averageScore || 0)}
              color="bg-emerald-500" delay={0.05} />
            <StatCard icon={Zap} label="Day Streak" value={`${statsData?.streak || 0} 🔥`}
              color="bg-orange-500" delay={0.1} />
            <StatCard icon={TrendingUp} label="Interview Types" value={statsData?.typePerformance.length || 0}
              sub="practiced" color="bg-violet-500" delay={0.15} />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance over time */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 app-card p-6"
        >
          <h2 className="font-semibold mb-4 text-foreground">Performance Over Time</h2>
          {chartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              Complete interviews to see your progress chart
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} stroke="rgba(255,255,255,0.1)" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip
                  contentStyle={{
                    background: '#0D1117',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    color: '#F8FAFC',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                  }}
                />
                <Area type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={2.5}
                  fill="url(#scoreGradient)" dot={{ fill: '#6366F1', strokeWidth: 2, r: 4, stroke: '#161B22' }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Topic radar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="app-card p-6"
        >
          <h2 className="font-semibold mb-4 text-foreground">Topic Performance</h2>
          {radarData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm text-center">
              Take multiple interview types to see topic performance
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <Radar name="Score" dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: FileText, label: 'Upload Resume', desc: 'Personalize your interviews', to: '/resume', colorStyle: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
          { icon: Play, label: 'Start Interview', desc: 'Practice with AI now', to: '/interview/setup', colorStyle: 'text-primary bg-primary/10 border-primary/20' },
          { icon: BarChart3, label: 'View Analytics', desc: 'Track your progress', to: '/analytics', colorStyle: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
        ].map((action, i) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            onClick={() => navigate(action.to)}
            className="app-card app-card-hover p-5 text-left group"
          >
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 ${action.colorStyle}`}>
              <action.icon className="w-5 h-5" />
            </div>
            <p className="font-semibold text-sm text-foreground">{action.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{action.desc}</p>
          </motion.button>
        ))}
      </div>

      {/* Recent interviews */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="app-card p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-foreground">Recent Interviews</h2>
          <button onClick={() => navigate('/history')} className="text-xs text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {interviewsLoading ? (
          <TableSkeleton rows={3} />
        ) : (interviewsData?.length || 0) === 0 ? (
          <EmptyState
            icon={History}
            title="No interviews yet"
            description="Start your first AI interview to track your progress here."
            action={{ label: 'Start Interview', onClick: () => navigate('/interview/setup') }}
          />
        ) : (
          <div className="space-y-3">
            {interviewsData?.map((interview) => (
              <div
                key={interview._id}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all cursor-pointer group"
                onClick={() => navigate(`/interview/${interview._id}/report`)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-lg shadow-[0_0_15px_rgba(99,102,241,0.1)] group-hover:scale-105 transition-transform duration-300">
                    {interview.type === 'behavioral' ? '🧠' : interview.type === 'react' ? '⚛️' : interview.type === 'system-design' ? '🏗️' : '💻'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{interview.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <DifficultyBadge difficulty={interview.difficulty} />
                      <span className="text-xs text-muted-foreground">{formatDate(interview.createdAt, 'relative')}</span>
                    </div>
                  </div>
                </div>
                {interview.overallScore !== undefined && (
                  <div className="text-right">
                    <p className={`text-lg font-bold ${getScoreColor(interview.overallScore)}`}>
                      {interview.overallScore}%
                    </p>
                    <p className="text-xs text-muted-foreground">{getScoreLabel(interview.overallScore)}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
