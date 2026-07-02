import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { interviewService } from '@/services/interview.service';
import { formatDate, formatDuration, getScoreColor, getScoreLabel, getScoreBadgeClass, capitalizeFirst } from '@/utils/helpers';
import { CardSkeleton } from '@/components/common/Skeleton';
import { ErrorState } from '@/components/common/EmptyState';
import {
  Trophy, TrendingUp, AlertCircle, CheckCircle2, BookOpen,
  ExternalLink, RotateCcw, Download, ChevronDown, ChevronUp,
  Target, Brain, MessageSquare, Star
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell
} from 'recharts';
import { Report, Feedback } from '@/types/api.types';

const ScoreRing = ({ score, size = 120 }: { score: number; size?: number }) => {
  const r = (size - 16) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : score >= 40 ? '#f97316' : '#ef4444';

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={8} />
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
        <span className="text-xs text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
};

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

  if (reportLoading || detailLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <CardSkeleton />
        <div className="grid grid-cols-3 gap-4">
          {[0, 1, 2].map(i => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (reportError || !reportData?.report) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="app-card p-8">
          <ErrorState
            title="Report not generated yet"
            description="Click below to generate your personalized AI interview report."
            onRetry={() => generateMutation.mutate()}
          />
          <div className="text-center mt-4">
            <button
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
              className="btn-primary"
            >
              {generateMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                  Generating...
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

  const radarData = report.topicScores.map(t => ({
    subject: capitalizeFirst(t.topic),
    score: t.score,
    fullMark: 100,
  }));

  const barData = report.topicScores.map(t => ({
    name: capitalizeFirst(t.topic).slice(0, 12),
    score: t.score,
  }));

  const SCORE_COLORS = ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Interview Report</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {interview && typeof interview === 'object' && 'title' in interview ? interview.title : 'Interview'} · {formatDate(report.generatedAt, 'long')}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/interview/setup')}
            className="btn-secondary flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Retake
          </button>
        </div>
      </motion.div>

      {/* Overall score */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="app-card p-6"
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ScoreRing score={report.overallScore} size={128} />
          <div className="flex-1 text-center sm:text-left">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold mb-3 ${getScoreBadgeClass(report.overallScore)} score-badge`}>
              <Trophy className="w-3.5 h-3.5" />
              {getScoreLabel(report.overallScore)}
            </div>
            <h2 className="text-xl font-bold mb-2 text-foreground">Overall Performance</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">{report.summary}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-sm">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>{report.answeredQuestions}/{report.totalQuestions} Answered</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-primary" />
                <span>{report.strongTopics.length} Strong Topics</span>
              </div>
              <div className="flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-orange-500" />
                <span>{report.weakTopics.length} Areas to Improve</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {radarData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="app-card p-6">
            <h3 className="font-semibold mb-4 text-foreground">Topic Radar</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                <Radar dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.25} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {barData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="app-card p-6">
            <h3 className="font-semibold mb-4 text-foreground">Topic Scores</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} stroke="rgba(255,255,255,0.1)" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} width={80} stroke="rgba(255,255,255,0.1)" />
                <Tooltip contentStyle={{ background: '#0D1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem', fontSize: '12px', color: '#F8FAFC' }} />
                <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                  {barData.map((entry, i) => (
                    <Cell key={i} fill={entry.score >= 80 ? '#10B981' : entry.score >= 60 ? '#EAB308' : entry.score >= 40 ? '#F97316' : '#EF4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="app-card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2 text-foreground">
            <Star className="w-4 h-4 text-yellow-500" />
            Strong Areas
          </h3>
          {report.strongTopics.length === 0 ? (
            <p className="text-sm text-muted-foreground">Complete more interviews to identify strong areas.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {report.strongTopics.map((t) => (
                <span key={t} className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                  ✓ {capitalizeFirst(t)}
                </span>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="app-card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2 text-foreground">
            <TrendingUp className="w-4 h-4 text-orange-500" />
            Needs Improvement
          </h3>
          {report.weakTopics.length === 0 ? (
            <p className="text-sm text-muted-foreground">Great job! No major weak areas found.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {report.weakTopics.map((t) => (
                <span key={t} className="px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-medium">
                  ↑ {capitalizeFirst(t)}
                </span>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Q&A Review */}
      {questions.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="app-card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2 text-foreground">
            <MessageSquare className="w-4 h-4" />
            Question-by-Question Analysis
          </h3>
          <div className="space-y-3">
            {questions.map((q, i) => {
              const answer = answers.find(a => a.questionId === q._id);
              const feedback = feedbacks.find(f => typeof f.questionId === 'object' && (f.questionId as any)._id === q._id || f.questionId === q._id);
              const isExpanded = expandedQ === q._id;

              return (
                <div key={q._id} className="border border-white/10 rounded-xl overflow-hidden bg-[#161B22]">
                  <button
                    onClick={() => setExpandedQ(isExpanded ? null : q._id)}
                    className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <p className="text-sm font-medium truncate text-foreground">{q.text}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                      {feedback && (
                        <span className={`text-sm font-bold ${getScoreColor(feedback.scores.overall)}`}>
                          {feedback.scores.overall}%
                        </span>
                      )}
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      className="px-4 pb-4 space-y-3 border-t border-white/10"
                    >
                      {answer?.textAnswer && (
                        <div className="mt-3">
                          <p className="text-xs font-medium text-muted-foreground mb-1">Your Answer</p>
                          <p className="text-sm text-foreground bg-black/20 rounded-lg p-3 leading-relaxed">
                            {answer.textAnswer}
                          </p>
                        </div>
                      )}
                      {feedback && (
                        <>
                          <div>
                            <p className="text-xs font-medium text-muted-foreground mb-1">AI Feedback</p>
                            <p className="text-sm leading-relaxed text-foreground">{feedback.overallFeedback}</p>
                          </div>
                          {feedback.idealAnswer && (
                            <div className="bg-emerald-500/10 rounded-lg p-3 border border-emerald-500/20">
                              <p className="text-xs font-medium text-emerald-400 mb-1">Ideal Answer</p>
                              <p className="text-sm text-emerald-200/90 leading-relaxed">{feedback.idealAnswer}</p>
                            </div>
                          )}
                          {feedback.improvements.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-muted-foreground mb-1.5">Improvements</p>
                              <ul className="space-y-1">
                                {feedback.improvements.slice(0, 3).map((imp, j) => (
                                  <li key={j} className="text-xs text-muted-foreground flex gap-1.5">
                                    <span className="text-primary mt-0.5">→</span>{imp}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </>
                      )}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Learning Path */}
      {report.learningPath.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="app-card p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2 text-foreground">
            <BookOpen className="w-4 h-4 text-primary" />
            AI Learning Recommendations
          </h3>
          <div className="space-y-3">
            {report.learningPath.map((resource, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 ${
                  resource.priority === 'high' ? 'bg-red-500/10 text-red-500' :
                  resource.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-blue-500/10 text-blue-500'
                }`}>
                  {resource.type === 'video' ? '🎥' : resource.type === 'course' ? '🎓' : resource.type === 'practice' ? '💻' : '📄'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{resource.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      resource.priority === 'high' ? 'bg-red-500/10 text-red-400' :
                      resource.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'
                    }`}>
                      {resource.priority} priority
                    </span>
                    <span className="text-xs text-muted-foreground capitalize">{resource.type}</span>
                  </div>
                </div>
                {resource.url && (
                  <a href={resource.url} target="_blank" rel="noopener noreferrer"
                    className="flex-shrink-0 p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recommendations */}
      {report.recommendations.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="app-card p-6">
          <h3 className="font-semibold mb-4 text-foreground">AI Recommendations</h3>
          <ul className="space-y-2">
            {report.recommendations.map((rec, i) => (
              <li key={i} className="flex gap-2.5 text-sm text-muted-foreground">
                <span className="text-primary font-bold flex-shrink-0">{i + 1}.</span>
                <span className="text-foreground">{rec}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3 pb-8">
        <button
          onClick={() => navigate('/interview/setup')}
          className="btn-primary flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Practice Again
        </button>
        <button
          onClick={() => navigate('/analytics')}
          className="btn-secondary flex items-center gap-2"
        >
          <TrendingUp className="w-4 h-4" />
          View Analytics
        </button>
      </div>
    </div>
  );
}
