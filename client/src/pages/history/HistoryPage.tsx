import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/services/api';
import { interviewService } from '@/services/interview.service';
import { Interview } from '@/types/api.types';
import { formatDate, getScoreLabel, capitalizeFirst, extractErrorMessage } from '@/utils/helpers';
import { TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { History, Search, Trash2, ExternalLink, RotateCcw } from 'lucide-react';

const scoreTextClass = (score: number) =>
  score >= 80 ? 'text-green-600' :
  score >= 60 ? 'text-amber-600' :
  score >= 40 ? 'text-orange-600' : 'text-red-600';

const difficultyClass = (d: string) =>
  d === 'easy'   ? 'bg-green-50 text-green-700 border-green-200' :
  d === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                   'bg-red-50 text-red-700 border-red-200';

export default function HistoryPage() {
  const [search, setSearch]       = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['interviews-history', search, typeFilter],
    queryFn: async () => {
      const params: any = { limit: 50, status: 'completed' };
      if (search)     params.search = search;
      if (typeFilter) params.type   = typeFilter;
      const { data } = await api.get('/interviews', { params });
      return data.data.interviews as Interview[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => interviewService.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['interviews-history'] }); toast.success('Interview deleted'); },
    onError:   (e) => toast.error(extractErrorMessage(e)),
  });

  const interviews = data || [];

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Interview History</h1>
        <p className="text-sm text-slate-500 mt-0.5">Review all your past sessions and track progress over time.</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search interviews…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="app-input pl-9"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="app-input w-auto min-w-[140px]"
        >
          <option value="">All Types</option>
          {['behavioral','technical','system-design','coding','react','frontend','backend','dsa','hr'].map((t) => (
            <option key={t} value={t}>{capitalizeFirst(t)}</option>
          ))}
        </select>
      </div>

      {/* List */}
      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={History}
          title="No interviews found"
          description={search ? 'Try adjusting your search terms.' : 'Complete your first interview to see it here.'}
        />
      ) : (
        <div className="app-card divide-y divide-gray-100 overflow-hidden">
          {interviews.map((interview) => (
            <div
              key={interview._id}
              className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors"
            >
              {/* Type icon */}
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-base flex-shrink-0">
                {interview.type === 'behavioral'    ? '🧠' :
                 interview.type === 'react'         ? '⚛️' :
                 interview.type === 'system-design' ? '🏗️' :
                 interview.type === 'dsa'           ? '📊' : '💻'}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-slate-900 truncate">{interview.title}</p>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <span className="text-xs text-slate-400 capitalize">
                    {interview.type.replace('-', ' ')}
                  </span>
                  <span className="text-xs text-slate-300">·</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${difficultyClass(interview.difficulty)}`}>
                    {capitalizeFirst(interview.difficulty)}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatDate(interview.completedAt || interview.createdAt, 'relative')}
                  </span>
                </div>
              </div>

              {/* Score */}
              {interview.overallScore !== undefined && (
                <div className="text-right flex-shrink-0">
                  <p className={`font-bold tabular-nums text-sm ${scoreTextClass(interview.overallScore)}`}>
                    {interview.overallScore}%
                  </p>
                  <p className="text-xs text-slate-400">{getScoreLabel(interview.overallScore)}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => navigate(`/interview/${interview._id}/report`)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                  title="View report"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigate('/interview/setup')}
                  className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                  title="Retake"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteMutation.mutate(interview._id)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
