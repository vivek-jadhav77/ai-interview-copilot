import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/services/api';
import { interviewService } from '@/services/interview.service';
import { Interview } from '@/types/api.types';
import { formatDate, getScoreColor, getScoreLabel, capitalizeFirst, extractErrorMessage } from '@/utils/helpers';
import { TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { History, Search, Trash2, ExternalLink, RotateCcw, Filter } from 'lucide-react';

export default function HistoryPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['interviews-history', search, typeFilter],
    queryFn: async () => {
      const params: any = { limit: 50, status: 'completed' };
      if (search) params.search = search;
      if (typeFilter) params.type = typeFilter;
      const { data } = await api.get('/interviews', { params });
      return data.data.interviews as Interview[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => interviewService.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['interviews-history'] }); toast.success('Interview deleted'); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const interviews = data || [];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1">Interview History</h1>
        <p className="text-muted-foreground text-sm">Review all your past interviews and track your progress</p>
      </motion.div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search interviews..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
        >
          <option value="">All Types</option>
          {['behavioral', 'technical', 'system-design', 'coding', 'react', 'frontend', 'backend', 'dsa', 'hr'].map(t => (
            <option key={t} value={t}>{capitalizeFirst(t)}</option>
          ))}
        </select>
      </div>

      {/* List */}
      {isLoading ? <TableSkeleton rows={5} /> : interviews.length === 0 ? (
        <EmptyState icon={History} title="No interviews found" description={search ? 'Try adjusting your search.' : 'Complete your first interview to see it here.'} />
      ) : (
        <div className="space-y-3">
          {interviews.map((interview, i) => (
            <motion.div
              key={interview._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="glass rounded-xl p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-lg flex-shrink-0">
                {interview.type === 'behavioral' ? '🧠' : interview.type === 'react' ? '⚛️' : interview.type === 'system-design' ? '🏗️' : interview.type === 'dsa' ? '📊' : '💻'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{interview.title}</p>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <span className="text-xs text-muted-foreground capitalize">{interview.type.replace('-', ' ')}</span>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${interview.difficulty === 'easy' ? 'text-green-600 bg-green-100 dark:bg-green-900/30' : interview.difficulty === 'medium' ? 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' : 'text-red-600 bg-red-100 dark:bg-red-900/30'}`}>
                    {capitalizeFirst(interview.difficulty)}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDate(interview.completedAt || interview.createdAt, 'relative')}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                {interview.overallScore !== undefined && (
                  <div className="text-right">
                    <p className={`font-bold ${getScoreColor(interview.overallScore)}`}>{interview.overallScore}%</p>
                    <p className="text-xs text-muted-foreground">{getScoreLabel(interview.overallScore)}</p>
                  </div>
                )}
                <button onClick={() => navigate(`/interview/${interview._id}/report`)} className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground">
                  <ExternalLink className="w-4 h-4" />
                </button>
                <button onClick={() => navigate('/interview/setup')} className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-primary">
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button onClick={() => deleteMutation.mutate(interview._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
