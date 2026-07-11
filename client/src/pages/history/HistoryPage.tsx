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
    <div className="space-y-6 pb-10">

      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Interview History</h1>
        <p className="text-sm font-medium text-slate-500 mt-1">Review all your past sessions and track progress over time.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search interviews…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 shadow-sm transition-colors"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm text-slate-700 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 shadow-sm transition-colors sm:w-48"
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
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
          <EmptyState
            icon={History}
            title="No interviews found"
            description={search ? 'Try adjusting your search terms.' : 'Complete your first interview to see it here.'}
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-100">
            {interviews.map((interview) => (
              <div
                key={interview._id}
                className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 hover:bg-slate-50 transition-colors"
              >
                {/* Type icon */}
                <div className="w-10 h-10 rounded-lg bg-slate-50 border border-gray-100 flex items-center justify-center text-lg flex-shrink-0 shadow-sm hidden sm:flex">
                  {interview.type === 'behavioral'    ? '🧠' :
                   interview.type === 'react'         ? '⚛️' :
                   interview.type === 'system-design' ? '🏗️' :
                   interview.type === 'dsa'           ? '📊' : '💻'}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">{interview.title}</p>
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {interview.type.replace('-', ' ')}
                    </span>
                    <span className="text-xs text-slate-300">·</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${difficultyClass(interview.difficulty)}`}>
                      {interview.difficulty}
                    </span>
                    <span className="text-xs text-slate-300">·</span>
                    <span className="text-xs font-medium text-slate-400">
                      {formatDate(interview.completedAt || interview.createdAt, 'relative')}
                    </span>
                  </div>
                </div>

                {/* Score */}
                {interview.overallScore !== undefined && (
                  <div className="text-left sm:text-right flex-shrink-0 self-start sm:self-auto">
                    <p className={`font-bold tabular-nums text-lg tracking-tight ${scoreTextClass(interview.overallScore)}`}>
                      {interview.overallScore}%
                    </p>
                    <p className="text-xs font-medium text-slate-400">{getScoreLabel(interview.overallScore)}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-auto">
                  <button
                    onClick={() => navigate(`/interview/${interview._id}/report`)}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 bg-white rounded-lg text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-colors shadow-sm"
                    title="View report"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Report</span>
                  </button>
                  <button
                    onClick={() => navigate('/interview/setup')}
                    className="p-2 border border-gray-200 bg-white rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
                    title="Retake"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-gray-200 mx-1 hidden sm:block" />
                  <button
                    onClick={() => deleteMutation.mutate(interview._id)}
                    className="p-2 border border-transparent rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
