import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { interviewService } from '@/services/interview.service';
import { formatDate, getScoreLabel, getScoreBadgeClass, capitalizeFirst } from '@/utils/helpers';
import { CardSkeleton } from '@/components/common/Skeleton';
import { ErrorState } from '@/components/common/EmptyState';
import {
  Trophy, TrendingUp, AlertCircle, CheckCircle2,
  BookOpen, ExternalLink, RotateCcw, ChevronDown, ChevronUp,
  Target, Brain, MessageSquare, Star
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts';
import { Report, Feedback } from '@/types/api.types';

/* ── Score ring (SVG) ─────────────────────────────────────────────── */
const ScoreRing = ({ score, size = 120 }: { score: number; size?: number }) => {
  const r = (size - 16) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color =
    score >= 80 ? '#16A34A' :
    score >= 60 ? '#D97706' :
    score >= 40 ? '#EA580C' : '#DC2626';

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F1F5F9" strokeWidth={8} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={8} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ - dash}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center mt-0.5">
        <span className="text-3xl font-bold tracking-tight" style={{ color }}>{score}</span>
        <span className="text-xs font-semibold text-slate-400">/ 100</span>
      </div>
    </div>
  );
};

/* ── Tooltip style ─────────────────────────────────────────────────── */
const TOOLTIP_STYLE = {
  background: '#ffffff',
  border: '1px solid #E5E7EB',
  borderRadius: '8px',
  color: '#0F172A',
  fontSize: '12px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  fontWeight: 500,
};

/* ── Bar color by score ───────────────────────────────────────────── */
const barColor = (score: number) =>
  score >= 80 ? '#16A34A' :
  score >= 60 ? '#D97706' :
  score >= 40 ? '#EA580C' : '#DC2626';

/* ── Score text color ─────────────────────────────────────────────── */
const scoreTextClass = (score: number) =>
  score >= 80 ? 'text-green-600' :
  score >= 60 ? 'text-amber-600' :
  score >= 40 ? 'text-orange-600' : 'text-red-600';

/* ── Main page ────────────────────────────────────────────────────── */
export default function InterviewReportPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [expandedQ, setExpandedQ] = useState<string | null>(null);

  const { data: reportData, isLoading: reportLoading, error: reportError } = useQuery({
    queryKey: ['report', id],
    queryFn: () => interviewService.getReport(id!),
    enabled: !!id,
  });

  const { data: interviewDetail, isLoading: detailLoading } = useQuery({
    queryKey: ['interview-detail', id],
    queryFn: () => interviewService.getById(id!),
    enabled: !!id,
  });

  const { data: feedbackData } = useQuery({
    queryKey: ['interview-feedback', id],
    queryFn: () => interviewService.getFeedback(id!),
    enabled: !!id,
  });

  const generateMutation = useMutation({
    mutationFn: () => interviewService.generateReport(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['report', id] });
      toast.success('Report generated!');
    },
    onError: () => toast.error('Failed to generate report. Please try again.'),
  });

  /* ── Loading state ──────────────────────────────────────────────── */
  if (reportLoading || detailLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  /* ── No report yet state ────────────────────────────────────────── */
  if (reportError || !reportData?.report) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-10 text-center">
          <ErrorState
            title="Report not generated yet"
            description="Click below to generate your personalized AI interview report."
            onRetry={() => generateMutation.mutate()}
          />
          <div className="mt-8">
            <button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
            >
              {generateMutation.isPending ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating…
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4" />
                  Generate AI Report
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const report = reportData.report;
  const interview = typeof report.interviewId === 'object' ? report.interviewId : interviewDetail?.interview;
  const questions = interviewDetail?.questions || [];
  const answers = interviewDetail?.answers || [];
  const feedbacks = feedbackData?.feedbacks || [];

  const radarData = report.topicScores.map((t) => ({
    subject: capitalizeFirst(t.topic),
    score: t.score,
    fullMark: 100,
  }));

  const barData = report.topicScores.map((t) => ({
    name: capitalizeFirst(t.topic).slice(0, 12),
    score: t.score,
  }));

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Interview Report</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            {interview && typeof interview === 'object' && 'title' in interview
              ? (interview as any).title : 'Interview'} · <span className="text-slate-400">{formatDate(report.generatedAt, 'long')}</span>
          </p>
        </div>
        <button
          onClick={() => navigate('/interview/setup')}
          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 bg-white text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
          Retake Interview
        </button>
      </div>

      {/* ── Overall score card ──────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <ScoreRing score={report.overallScore} size={140} />
          <div className="flex-1 text-center sm:text-left">
            <div className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider mb-4 shadow-sm ${
              report.overallScore >= 80 ? 'bg-green-50 text-green-700 border border-green-200' :
              report.overallScore >= 60 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
              'bg-red-50 text-red-700 border border-red-200'
            }`}>
              <Trophy className="w-4 h-4" />
              {getScoreLabel(report.overallScore)}
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Overall Performance</h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">{report.summary}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm font-medium text-slate-700">
              <div className="flex items-center gap-1.5 bg-slate-50 border border-gray-100 px-3 py-1.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                {report.answeredQuestions}/{report.totalQuestions} Answered
              </div>
              <div className="flex items-center gap-1.5 bg-slate-50 border border-gray-100 px-3 py-1.5 rounded-lg">
                <Target className="w-4 h-4 text-blue-600" />
                {report.strongTopics.length} Strong Topics
              </div>
              <div className="flex items-center gap-1.5 bg-slate-50 border border-gray-100 px-3 py-1.5 rounded-lg">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                {report.weakTopics.length} Areas to Improve
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Charts ──────────────────────────────────────────────────── */}
      {(radarData.length > 0 || barData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {radarData.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h3 className="text-base font-semibold text-slate-900 mb-4 tracking-tight">Topic Radar</h3>
              <ResponsiveContainer width="100%" height={240}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#E5E7EB" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#64748B', fontWeight: 500 }} />
                  <Radar dataKey="score" stroke="#2563EB" fill="#3B82F6" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {barData.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h3 className="text-base font-semibold text-slate-900 mb-4 tracking-tight">Topic Scores</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} stroke="#E5E7EB" />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#475569', fontWeight: 500 }} width={85} stroke="#E5E7EB" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{fill: '#F8FAFC'}} />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={24}>
                    {barData.map((entry, i) => (
                      <Cell key={i} fill={barColor(entry.score)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* ── Strengths & weaknesses ──────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-5 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" />
            Strong Areas
          </h3>
          {report.strongTopics.length === 0 ? (
            <p className="text-sm text-slate-500">Complete more interviews to identify strong areas.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {report.strongTopics.map((t) => (
                <span key={t} className="px-3 py-1.5 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs font-bold tracking-wide uppercase shadow-sm">
                  ✓ {t}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-5 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-600" />
            Needs Improvement
          </h3>
          {report.weakTopics.length === 0 ? (
            <p className="text-sm text-slate-500">No major weak areas found. Great job!</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {report.weakTopics.map((t) => (
                <span key={t} className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold tracking-wide uppercase shadow-sm">
                  ↑ {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Q&A Review ─────────────────────────────────────────────── */}
      {questions.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-5 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-slate-400" />
            Question-by-Question Analysis
          </h3>
          <div className="space-y-3">
            {questions.map((q, i) => {
              const answer = answers.find((a) => a.questionId === q._id);
              const feedback = feedbacks.find(
                (f) => typeof f.questionId === 'object'
                  ? (f.questionId as any)._id === q._id
                  : f.questionId === q._id
              );
              const isExpanded = expandedQ === q._id;

              return (
                <div key={q._id} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                  <button
                    onClick={() => setExpandedQ(isExpanded ? null : q._id)}
                    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 truncate pr-4">{q.text}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      {feedback && (
                        <span className={`text-sm font-bold tabular-nums bg-slate-50 px-2 py-1 rounded-md border border-gray-100 ${scoreTextClass(feedback.scores.overall)}`}>
                          {feedback.scores.overall}%
                        </span>
                      )}
                      {isExpanded
                        ? <ChevronUp className="w-4 h-4 text-slate-400" />
                        : <ChevronDown className="w-4 h-4 text-slate-400" />
                      }
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 space-y-4 border-t border-gray-100 pt-4 bg-slate-50/50">
                      {answer?.textAnswer && (
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Your Answer</p>
                          <p className="text-sm text-slate-800 bg-white rounded-lg p-4 border border-gray-200 shadow-sm leading-relaxed">
                            {answer.textAnswer}
                          </p>
                        </div>
                      )}
                      {feedback && (
                        <>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">AI Feedback</p>
                            <p className="text-sm text-slate-700 leading-relaxed bg-white rounded-lg p-4 border border-gray-200 shadow-sm">{feedback.overallFeedback}</p>
                          </div>
                          {feedback.idealAnswer && (
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-green-700 mb-2 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Ideal Answer
                              </p>
                              <p className="text-sm text-green-800 bg-green-50/50 rounded-lg p-4 border border-green-200 leading-relaxed">
                                {feedback.idealAnswer}
                              </p>
                            </div>
                          )}
                          {feedback.improvements.length > 0 && (
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-2 flex items-center gap-1.5">
                                <TrendingUp className="w-3.5 h-3.5" /> How to Improve
                              </p>
                              <ul className="space-y-2 bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                                {feedback.improvements.map((imp, j) => (
                                  <li key={j} className="text-sm text-slate-700 flex items-start gap-2">
                                    <span className="text-blue-600 font-bold mt-0.5">•</span>{imp}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Learning path ────────────────────────────────────────────── */}
      {report.learningPath.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-5 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            AI Learning Recommendations
          </h3>
          <div className="space-y-3">
            {report.learningPath.map((resource, i) => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-gray-100 bg-slate-50/50">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 shadow-sm border ${
                  resource.priority === 'high'   ? 'bg-red-50 text-red-600 border-red-100' :
                  resource.priority === 'medium' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                  'bg-blue-50 text-blue-600 border-blue-100'
                }`}>
                  {resource.type === 'video' ? '🎥' : resource.type === 'course' ? '🎓' : resource.type === 'practice' ? '💻' : '📄'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 mb-1">{resource.title}</p>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wide border ${
                      resource.priority === 'high'   ? 'bg-red-50 text-red-700 border-red-200' :
                      resource.priority === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-blue-50 text-blue-700 border-blue-200'
                    }`}>
                      {resource.priority}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wide bg-white border border-gray-200 px-2 py-0.5 rounded-md">
                      {resource.type}
                    </span>
                  </div>
                </div>
                {resource.url && (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 p-2 rounded-lg bg-white border border-gray-200 hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── AI Recommendations ──────────────────────────────────────── */}
      {report.recommendations.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">Key Takeaways</h3>
          <ul className="space-y-3">
            {report.recommendations.map((rec, i) => (
              <li key={i} className="flex gap-3 text-sm bg-slate-50 p-4 rounded-lg border border-gray-100">
                <span className="text-blue-600 font-bold flex-shrink-0">{i + 1}.</span>
                <span className="text-slate-700 font-medium leading-relaxed">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Actions ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pt-2">
        <button onClick={() => navigate('/interview/setup')} className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm">
          <RotateCcw className="w-4 h-4" />
          Practice Again
        </button>
        <button onClick={() => navigate('/analytics')} className="inline-flex items-center gap-2 px-5 py-2.5 border border-gray-200 bg-white text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm">
          <TrendingUp className="w-4 h-4 text-slate-400" />
          View Analytics
        </button>
      </div>
    </div>
  );
}
