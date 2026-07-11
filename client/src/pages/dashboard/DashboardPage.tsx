import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { formatDate, getScoreColor, getScoreLabel, capitalizeFirst } from '@/utils/helpers';
import { CardSkeleton, TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Play, TrendingUp, Target, Zap, ArrowRight,
  FileText, Plus, History, BarChart3
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { Interview, UserStats } from '@/types/api.types';

/* ── Stat card ────────────────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, sub, iconClass }: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  sub?: string;
  iconClass: string;
}) => (
  <div className="app-card p-5">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${iconClass}`}>
        <Icon className="w-4 h-4" />
      </div>
      {sub && (
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
          {sub}
        </span>
      )}
    </div>
    <p className="text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
    <p className="text-sm text-slate-500 mt-0.5">{label}</p>
  </div>
);

/* ── Difficulty badge ─────────────────────────────────────────────── */
const DifficultyBadge = ({ difficulty }: { difficulty: string }) => {
  const cls =
    difficulty === 'easy'   ? 'bg-green-50 text-green-700 border-green-200' :
    difficulty === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              'bg-red-50 text-red-700 border-red-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {capitalizeFirst(difficulty)}
    </span>
  );
};

/* ── Score color (plain text) ─────────────────────────────────────── */
const scoreTextClass = (score: number) =>
  score >= 85 ? 'text-green-600' :
  score >= 70 ? 'text-amber-600' :
  score >= 50 ? 'text-orange-600' :
                'text-red-600';

/* ── Chart tooltip style ──────────────────────────────────────────── */
const TOOLTIP_STYLE = {
  background: '#ffffff',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  color: '#0F172A',
  fontSize: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

/* ── Main page ────────────────────────────────────────────────────── */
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

  const radarData = statsData?.typePerformance.slice(0, 6).map((p) => ({
    subject: capitalizeFirst(p.type),
    score: p.averageScore,
    fullMark: 100,
  })) || [];

  const greeting =
    new Date().getHours() < 12 ? 'Good morning' :
    new Date().getHours() < 17 ? 'Good afternoon' :
    'Good evening';

  return (
    <div className="space-y-6">

      {/* ── Header row ──────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {greeting}, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {statsData?.totalInterviews === 0
              ? "You haven't taken any interviews yet — start your first one!"
              : `You've completed ${statsData?.totalInterviews} interview${statsData?.totalInterviews !== 1 ? 's' : ''}. Keep going.`}
          </p>
        </div>
        <button
          onClick={() => navigate('/interview/setup')}
          className="btn-primary whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          New Interview
        </button>
      </div>

      {/* ── Streak banner ───────────────────────────────────────────── */}
      {(user?.streak || 0) >= 3 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-sm">
          <span className="text-xl">🔥</span>
          <div>
            <span className="font-semibold text-amber-800">{user?.streak}-day streak!</span>
            <span className="text-amber-700 ml-2">Keep practicing daily to maintain it.</span>
          </div>
        </div>
      )}

      {/* ── Stat cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard icon={Play}      label="Total Interviews" value={statsData?.totalInterviews || 0}
              iconClass="bg-blue-50 text-blue-600" />
            <StatCard icon={Target}    label="Average Score"    value={`${statsData?.averageScore || 0}%`}
              sub={getScoreLabel(statsData?.averageScore || 0)}
              iconClass="bg-green-50 text-green-600" />
            <StatCard icon={Zap}       label="Day Streak"       value={`${statsData?.streak || 0} 🔥`}
              iconClass="bg-amber-50 text-amber-600" />
            <StatCard icon={TrendingUp} label="Types Practiced"  value={statsData?.typePerformance.length || 0}
              iconClass="bg-violet-50 text-violet-600" />
          </>
        )}
      </div>

      {/* ── Charts row ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Performance over time */}
        <div className="lg:col-span-2 app-card p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Performance Over Time</h2>
          {chartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
              Complete interviews to see your progress chart
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94A3B8' }} stroke="#E5E7EB" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} stroke="#E5E7EB" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#scoreGradient)"
                  dot={{ fill: '#2563EB', strokeWidth: 2, r: 3, stroke: '#ffffff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Topic radar */}
        <div className="app-card p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Topic Performance</h2>
          {radarData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-400 text-sm text-center px-4">
              Take multiple interview types to see topic performance
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#E5E7EB" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <Radar name="Score" dataKey="score" stroke="#2563EB" fill="#2563EB" fillOpacity={0.12} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Quick actions ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: FileText,  label: 'Upload Resume',  desc: 'Personalize your interview questions', to: '/resume',          iconClass: 'bg-blue-50 text-blue-600' },
          { icon: Play,      label: 'Start Interview', desc: 'Begin a new AI practice session',     to: '/interview/setup', iconClass: 'bg-green-50 text-green-600' },
          { icon: BarChart3, label: 'View Analytics',  desc: 'Track your improvement over time',    to: '/analytics',       iconClass: 'bg-violet-50 text-violet-600' },
        ].map((action) => (
          <button
            key={action.label}
            onClick={() => navigate(action.to)}
            className="app-card app-card-hover p-5 text-left group"
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${action.iconClass}`}>
              <action.icon className="w-4 h-4" />
            </div>
            <p className="font-semibold text-sm text-slate-900">{action.label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{action.desc}</p>
          </button>
        ))}
      </div>

      {/* ── Recent interviews ────────────────────────────────────────── */}
      <div className="app-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">Recent Interviews</h2>
          <button
            onClick={() => navigate('/history')}
            className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
          >
            View all <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {interviewsLoading ? (
          <TableSkeleton rows={3} />
        ) : (interviewsData?.length || 0) === 0 ? (
          <EmptyState
            icon={History}
            title="No interviews yet"
            description="Start your first AI interview to see results here."
            action={{ label: 'Start Interview', onClick: () => navigate('/interview/setup') }}
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {interviewsData?.map((interview) => (
              <div
                key={interview._id}
                className="flex items-center justify-between py-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg cursor-pointer transition-colors group"
                onClick={() => navigate(`/interview/${interview._id}/report`)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-base flex-shrink-0">
                    {interview.type === 'behavioral' ? '🧠' :
                     interview.type === 'react' ? '⚛️' :
                     interview.type === 'system-design' ? '🏗️' : '💻'}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 group-hover:text-blue-600 transition-colors">
                      {interview.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <DifficultyBadge difficulty={interview.difficulty} />
                      <span className="text-xs text-slate-400">{formatDate(interview.createdAt, 'relative')}</span>
                    </div>
                  </div>
                </div>
                {interview.overallScore !== undefined && (
                  <div className="text-right flex-shrink-0">
                    <p className={`text-base font-bold ${scoreTextClass(interview.overallScore)}`}>
                      {interview.overallScore}%
                    </p>
                    <p className="text-xs text-slate-400">{getScoreLabel(interview.overallScore)}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
