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
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color }}>{score}</span>
        <span className="text-xs text-slate-400">/ 100</span>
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
      <div className="max-w-4xl mx-auto space-y-5">
        <CardSkeleton />
        <div className="grid grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  /* ── No report yet state ────────────────────────────────────────── */
  if (reportError || !reportData?.report) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="app-card p-8">
          <ErrorState
            title="Report not generated yet"
            description="Click below to generate your personalized AI interview report."
            onRetry={() => generateMutation.mutate()}
          />
          <div className="text-center mt-5">
            <button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
              className="btn-primary"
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
    <div className="max-w-4xl mx-auto space-y-5">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Interview Report</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {interview && typeof interview === 'object' && 'title' in interview
              ? (interview as any).title : 'Interview'} · {formatDate(report.generatedAt, 'long')}
          </p>
        </div>
        <button
          onClick={() => navigate('/interview/setup')}
          className="btn-secondary self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Retake
        </button>
      </div>

      {/* ── Overall score card ──────────────────────────────────────── */}
      <div className="app-card p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ScoreRing score={report.overallScore} size={128} />
          <div className="flex-1 text-center sm:text-left">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold mb-3 ${
              report.overallScore >= 80 ? 'bg-green-50 text-green-700 border border-green-200' :
              report.overallScore >= 60 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
              'bg-red-50 text-red-700 border border-red-200'
            }`}>
              <Trophy className="w-3.5 h-3.5" />
              {getScoreLabel(report.overallScore)}
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2">Overall Performance</h2>
            <p className="text-slate-500 text-sm leading-relaxed">{report.summary}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                {report.answeredQuestions}/{report.totalQuestions} Answered
              </div>
              <div className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-blue-600" />
                {report.strongTopics.length} Strong Topics
              </div>
              <div className="flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                {report.weakTopics.length} Areas to Improve
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Charts ──────────────────────────────────────────────────── */}
      {(radarData.length > 0 || barData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {radarData.length > 0 && (
            <div className="app-card p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Topic Radar</h3>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#E5E7EB" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Radar dataKey="score" stroke="#2563EB" fill="#2563EB" fillOpacity={0.12} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {barData.length > 0 && (
            <div className="app-card p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Topic Scores</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} stroke="#E5E7EB" />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} width={80} stroke="#E5E7EB" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]}>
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="app-card p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500" />
            Strong Areas
          </h3>
          {report.strongTopics.length === 0 ? (
            <p className="text-sm text-slate-500">Complete more interviews to identify strong areas.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {report.strongTopics.map((t) => (
                <span key={t} className="px-2.5 py-1 rounded-full bg-green-50 border border-green-200 text-green-700 text-xs font-medium">
                  ✓ {capitalizeFirst(t)}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="app-card p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-600" />
            Needs Improvement
          </h3>
          {report.weakTopics.length === 0 ? (
            <p className="text-sm text-slate-500">No major weak areas found. Great job!</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {report.weakTopics.map((t) => (
                <span key={t} className="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium">
                  ↑ {capitalizeFirst(t)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Q&A Review ─────────────────────────────────────────────── */}
      {questions.length > 0 && (
        <div className="app-card p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-slate-500" />
            Question-by-Question Analysis
          </h3>
          <div className="space-y-2">
            {questions.map((q, i) => {
              const answer = answers.find((a) => a.questionId === q._id);
              const feedback = feedbacks.find(
                (f) => typeof f.questionId === 'object'
                  ? (f.questionId as any)._id === q._id
                  : f.questionId === q._id
              );
              const isExpanded = expandedQ === q._id;

              return (
                <div key={q._id} className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <button
                    onClick={() => setExpandedQ(isExpanded ? null : q._id)}
                    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <p className="text-sm font-medium text-slate-900 truncate">{q.text}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                      {feedback && (
                        <span className={`text-sm font-bold tabular-nums ${scoreTextClass(feedback.scores.overall)}`}>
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
                    <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3 bg-slate-50">
                      {answer?.textAnswer && (
                        <div>
                          <p className="text-xs font-semibold text-slate-500 mb-1">Your Answer</p>
                          <p className="text-sm text-slate-700 bg-white rounded-lg p-3 border border-gray-200 leading-relaxed">
                            {answer.textAnswer}
                          </p>
                        </div>
                      )}
                      {feedback && (
                        <>
                          <div>
                            <p className="text-xs font-semibold text-slate-500 mb-1">AI Feedback</p>
                            <p className="text-sm text-slate-700 leading-relaxed">{feedback.overallFeedback}</p>
                          </div>
                          {feedback.idealAnswer && (
                            <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                              <p className="text-xs font-semibold text-green-700 mb-1">Ideal Answer</p>
                              <p className="text-sm text-green-800 leading-relaxed">{feedback.idealAnswer}</p>
                            </div>
                          )}
                          {feedback.improvements.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold text-slate-500 mb-1.5">Improvements</p>
                              <ul className="space-y-1">
                                {feedback.improvements.slice(0, 3).map((imp, j) => (
                                  <li key={j} className="text-xs text-slate-600 flex items-start gap-1.5">
                                    <span className="text-blue-600 mt-0.5">→</span>{imp}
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
        <div className="app-card p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            AI Learning Recommendations
          </h3>
          <div className="space-y-2">
            {report.learningPath.map((resource, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-gray-200">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${
                  resource.priority === 'high'   ? 'bg-red-50 text-red-600' :
                  resource.priority === 'medium' ? 'bg-amber-50 text-amber-600' :
                  'bg-blue-50 text-blue-600'
                }`}>
                  {resource.type === 'video' ? '🎥' : resource.type === 'course' ? '🎓' : resource.type === 'practice' ? '💻' : '📄'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">{resource.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                      resource.priority === 'high'   ? 'bg-red-50 text-red-600' :
                      resource.priority === 'medium' ? 'bg-amber-50 text-amber-600' :
                      'bg-blue-50 text-blue-600'
                    }`}>
                      {resource.priority} priority
                    </span>
                    <span className="text-xs text-slate-400 capitalize">{resource.type}</span>
                  </div>
                </div>
                {resource.url && (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 p-1.5 rounded-md hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors"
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
        <div className="app-card p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">AI Recommendations</h3>
          <ol className="space-y-2">
            {report.recommendations.map((rec, i) => (
              <li key={i} className="flex gap-2.5 text-sm">
                <span className="text-blue-600 font-bold flex-shrink-0">{i + 1}.</span>
                <span className="text-slate-700">{rec}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* ── Actions ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 pb-6">
        <button onClick={() => navigate('/interview/setup')} className="btn-primary">
          <RotateCcw className="w-4 h-4" />
          Practice Again
        </button>
        <button onClick={() => navigate('/analytics')} className="btn-secondary">
          <TrendingUp className="w-4 h-4" />
          View Analytics
        </button>
      </div>
    </div>
  );
}
