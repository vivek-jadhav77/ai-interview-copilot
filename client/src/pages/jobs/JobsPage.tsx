import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { jobService, resumeService } from '@/services/resume.service';
import { formatDate, extractErrorMessage } from '@/utils/helpers';
import { TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Briefcase, Plus, Trash2, Zap, X, GitCompare } from 'lucide-react';

export default function JobsPage() {
  const [showForm, setShowForm] = useState(false);
  const [comparingJobId, setComparingJobId] = useState<string | null>(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ['jobs'], queryFn: () => jobService.getAll() });
  const { data: resumesData } = useQuery({ queryKey: ['resumes'], queryFn: () => resumeService.getAll() });

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<{ title: string; company?: string; rawText: string }>();

  const createMutation = useMutation({
    mutationFn: (data: any) => jobService.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['jobs'] }); toast.success('Job saved!'); setShowForm(false); reset(); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => jobService.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['jobs'] }); toast.success('Job deleted'); },
  });

  const compareMutation = useMutation({
    mutationFn: ({ jobId, resumeId }: { jobId: string; resumeId: string }) => jobService.compareWithResume(jobId, resumeId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['jobs'] }); toast.success('Comparison complete!'); setComparingJobId(null); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const jobs = data?.jobs || [];
  const resumes = resumesData?.resumes || [];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Job Descriptions</h1>
          <p className="text-muted-foreground text-sm mt-1">Save job postings to get personalized interview questions</p>
        </div>
        <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> Add Job
        </button>
      </motion.div>

      {/* Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6 border border-primary/20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Add Job Description</h2>
            <button onClick={() => { setShowForm(false); reset(); }} className="p-1.5 rounded-lg hover:bg-accent"><X className="w-4 h-4" /></button>
          </div>
          <form onSubmit={handleSubmit(d => createMutation.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Job Title *</label>
                <input {...register('title', { required: true })} placeholder="Software Engineer" className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium">Company</label>
                <input {...register('company')} placeholder="Google" className="mt-1 w-full px-3 py-2.5 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Job Description *</label>
              <textarea {...register('rawText', { required: true })} rows={8} placeholder="Paste the full job description here..." className="mt-1 w-full px-3 py-2.5 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-none" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => { setShowForm(false); reset(); }} className="px-4 py-2 rounded-xl border border-border text-sm hover:bg-accent transition-colors">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50">
                {isSubmitting ? 'Saving...' : 'Save Job'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Jobs list */}
      {isLoading ? <TableSkeleton rows={3} /> : jobs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No jobs saved" description="Add a job description to get tailored interview questions." action={{ label: 'Add Job', onClick: () => setShowForm(true) }} />
      ) : (
        <div className="space-y-4">
          {jobs.map((job, i) => (
            <motion.div key={job._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{job.title}</p>
                    {job.company && <p className="text-xs text-muted-foreground">{job.company}</p>}
                    <p className="text-xs text-muted-foreground mt-0.5">{formatDate(job.createdAt, 'relative')}</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {resumes.length > 0 && (
                    <button onClick={() => setComparingJobId(job._id)} className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-primary" title="Compare with resume">
                      <GitCompare className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => deleteMutation.mutate(job._id)} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/10 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Resume comparison selector */}
              {comparingJobId === job._id && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-muted/30 space-y-3">
                  <p className="text-sm font-medium">Select resume to compare:</p>
                  <div className="space-y-2">
                    {resumes.map(r => (
                      <button key={r._id} onClick={() => compareMutation.mutate({ jobId: job._id, resumeId: r._id })}
                        disabled={compareMutation.isPending}
                        className="w-full text-left p-3 rounded-xl border border-border hover:border-primary/40 transition-colors text-sm disabled:opacity-50">
                        {r.fileName}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setComparingJobId(null)} className="text-xs text-muted-foreground hover:text-foreground">Cancel</button>
                </motion.div>
              )}

              {/* Comparison result */}
              {job.resumeComparison?.analysis && (
                <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Resume Match</span>
                    <span className={`text-lg font-bold ${job.resumeComparison.analysis.matchPercentage >= 70 ? 'text-green-500' : job.resumeComparison.analysis.matchPercentage >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                      {job.resumeComparison.analysis.matchPercentage}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-border rounded-full overflow-hidden mb-3">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${job.resumeComparison.analysis.matchPercentage}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground">{job.resumeComparison.analysis.overallFeedback}</p>
                  {job.resumeComparison.analysis.missingSkills.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs font-medium text-orange-500 mb-1">Missing Skills:</p>
                      <div className="flex flex-wrap gap-1">
                        {job.resumeComparison.analysis.missingSkills.slice(0, 6).map(s => (
                          <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
