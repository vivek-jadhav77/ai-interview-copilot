import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { formatDate, getScoreLabel, capitalizeFirst } from '@/utils/helpers';
import { CardSkeleton, TableSkeleton } from '@/components/common/Skeleton';
import {
  Play, TrendingUp, Target, Zap, ArrowRight,
  FileText, BarChart3, LineChart as LineChartIcon, LayoutTemplate
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { Interview, UserStats } from '@/types/api.types';

/* ── Stat card ────────────────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, sub, iconClass, subClass = "text-slate-500" }: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  iconClass: string;
  subClass?: string;
}) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <div className={`p-2 rounded-lg flex-shrink-0 ${iconClass}`}>
        <Icon className="w-4 h-4" />
      </div>
    </div>
    <div className="mt-4">
      <h3 className="text-3xl font-bold text-slate-900 tracking-tight tabular-nums">{value}</h3>
      {sub && (
        <p className={`text-xs font-medium mt-1.5 ${subClass}`}>
          {sub}
        </p>
      )}
    </div>
  </div>
);

/* ── Difficulty badge ─────────────────────────────────────────────── */
const DifficultyBadge = ({ difficulty }: { difficulty: string }) => {
  const cls =
    difficulty === 'easy'   ? 'bg-green-50 text-green-700 border-green-200' :
    difficulty === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              'bg-red-50 text-red-700 border-red-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border uppercase tracking-wider ${cls}`}>
      {difficulty}
    </span>
  );
};

/* ── Score color (plain text) ─────────────────────────────────────── */
const scoreTextClass = (score: number) =>
  score >= 85 ? 'text-green-600' :
  score >= 70 ? 'text-amber-600' :
  score >= 50 ? 'text-amber-500' :
                'text-red-600';

/* ── Chart tooltip style ──────────────────────────────────────────── */
const TOOLTIP_STYLE = {
  background: '#ffffff',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  color: '#0F172A',
  fontSize: '12px',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  padding: '8px 12px'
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

  const emptyChartState = (title: string, icon: React.ReactNode) => (
    <div className="h-[240px] flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-lg border border-dashed border-gray-200">
      <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-3 shadow-sm">
        {icon}
      </div>
      <p className="text-sm font-medium text-slate-600">{title}</p>
      <p className="text-xs text-slate-400 mt-1">Complete interviews to unlock insights</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-10">

      {/* ── Header row ──────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {greeting}, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {statsData?.totalInterviews === 0
              ? "Ready to ace your next interview? Let's get started."
              : `You've completed ${statsData?.totalInterviews} practice sessions so far.`}
          </p>
        </div>
      </div>

      {/* ── Stat cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <StatCard 
              icon={Play} 
              label="Total Interviews" 
              value={statsData?.totalInterviews || 0}
              sub={statsData?.totalInterviews === 0 ? 'Start your first one!' : '+1 this week'}
              iconClass="bg-blue-50 text-blue-600" 
              subClass="text-blue-600"
            />
            <StatCard 
              icon={Target} 
              label="Average Score" 
              value={`${statsData?.averageScore || 0}%`}
              sub={statsData?.totalInterviews === 0 ? 'No score yet' : getScoreLabel(statsData?.averageScore || 0)}
              iconClass="bg-green-50 text-green-600"
              subClass={scoreTextClass(statsData?.averageScore || 0)}
            />
            <StatCard 
              icon={Zap} 
              label="Current Streak" 
              value={statsData?.streak || 0}
              sub={statsData?.streak && statsData.streak > 2 ? 'You are on fire! 🔥' : 'Practice today to build a streak'}
              iconClass="bg-amber-50 text-amber-600" 
              subClass="text-amber-600"
            />
            <StatCard 
              icon={LayoutTemplate} 
              label="Topics Covered"  
              value={statsData?.typePerformance.length || 0}
              sub="Across all sessions"
              iconClass="bg-violet-50 text-violet-600" 
            />
          </>
        )}
      </div>

      {/* ── Charts row ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Performance over time */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-semibold text-slate-900">Performance Trend</h2>
          </div>
          {chartData.length === 0 ? (
            emptyChartState("No data available yet", <LineChartIcon className="w-5 h-5 text-slate-400" />)
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2563EB" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12, fill: '#64748B' }} 
                  stroke="#E5E7EB" 
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  domain={[0, 100]} 
                  tick={{ fontSize: 12, fill: '#64748B' }} 
                  stroke="#E5E7EB" 
                  tickLine={false}
                  axisLine={false}
                  dx={-10}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ stroke: '#E5E7EB', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#scoreGradient)"
                  dot={{ fill: '#ffffff', strokeWidth: 2, r: 4, stroke: '#2563EB' }}
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#2563EB' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Topic radar */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col">
          <h2 className="text-base font-semibold text-slate-900 mb-6">Skill Coverage</h2>
          {radarData.length === 0 ? (
            <div className="flex-1 flex flex-col justify-center">
              {emptyChartState("Not enough skills", <Target className="w-5 h-5 text-slate-400" />)}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center -ml-2 -mr-2">
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData} outerRadius="75%">
                  <PolarGrid stroke="#E5E7EB" />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fontSize: 11, fill: '#64748B', fontWeight: 500 }} 
                  />
                  <Radar name="Score" dataKey="score" stroke="#2563EB" fill="#2563EB" fillOpacity={0.15} strokeWidth={2} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom row: Quick Actions & Recent ──────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick actions */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 mb-2">Quick Actions</h2>
          {[
            { icon: Play,      label: 'Start New Interview', desc: 'Practice with AI',        to: '/interview/setup', iconClass: 'bg-blue-50 text-blue-600',    borderClass: 'border-blue-100 hover:border-blue-300' },
            { icon: FileText,  label: 'Upload Resume',       desc: 'Tailor your questions',   to: '/resume',          iconClass: 'bg-slate-100 text-slate-600', borderClass: 'border-gray-200 hover:border-gray-300' },
            { icon: BarChart3, label: 'View Analytics',      desc: 'See detailed metrics',    to: '/analytics',       iconClass: 'bg-slate-100 text-slate-600', borderClass: 'border-gray-200 hover:border-gray-300' },
          ].map((action) => (
            <button
              key={action.label}
              onClick={() => navigate(action.to)}
              className={`w-full bg-white border ${action.borderClass} rounded-xl p-4 flex items-center gap-4 hover:shadow-sm transition-all text-left group`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${action.iconClass}`}>
                <action.icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">{action.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{action.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
            </button>
          ))}
        </div>

        {/* Recent interviews */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="text-base font-semibold text-slate-900">Recent Sessions</h2>
            <button
              onClick={() => navigate('/history')}
              className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-1.5"
            >
              View History
            </button>
          </div>

          <div className="flex-1 p-2">
            {interviewsLoading ? (
              <div className="p-4"><TableSkeleton rows={3} /></div>
            ) : (interviewsData?.length || 0) === 0 ? (
              <div className="p-8 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3 border border-gray-100">
                  <Play className="w-5 h-5 text-slate-400 ml-1" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">No sessions yet</h3>
                <p className="text-sm text-slate-500 mb-4 max-w-[250px]">Start an AI practice interview to test your skills.</p>
                <button onClick={() => navigate('/interview/setup')} className="btn-primary btn-sm">
                  Start Practice
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {interviewsData?.map((interview) => (
                  <div
                    key={interview._id}
                    className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group"
                    onClick={() => navigate(`/interview/${interview._id}/report`)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-slate-50 border border-gray-100 flex items-center justify-center text-lg flex-shrink-0">
                        {interview.type === 'behavioral' ? '🧠' :
                         interview.type === 'react' ? '⚛️' :
                         interview.type === 'system-design' ? '🏗️' : '💻'}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {interview.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <DifficultyBadge difficulty={interview.difficulty} />
                          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">{interview.type.replace('-', ' ')}</span>
                          <span className="text-[11px] text-slate-400">· {formatDate(interview.createdAt, 'relative')}</span>
                        </div>
                      </div>
                    </div>
                    {interview.overallScore !== undefined && (
                      <div className="text-right flex-shrink-0 flex items-center gap-4">
                        <div className="hidden sm:block text-right">
                          <p className={`text-sm font-bold tabular-nums ${scoreTextClass(interview.overallScore)}`}>
                            {interview.overallScore}%
                          </p>
                          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">{getScoreLabel(interview.overallScore)}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
}
