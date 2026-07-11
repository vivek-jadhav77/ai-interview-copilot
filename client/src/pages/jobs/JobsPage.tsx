import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { jobService, resumeService } from '@/services/resume.service';
import { formatDate, extractErrorMessage } from '@/utils/helpers';
import { TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Briefcase, Plus, Trash2, X, GitCompare, Building2, CheckCircle, AlertTriangle } from 'lucide-react';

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
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Saved Jobs</h1>
          <p className="text-sm text-slate-500 mt-1">Save job postings to get personalized interview questions</p>
        </div>
        <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Add Job
        </button>
      </motion.div>

      {/* Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5 border-b border-gray-100 pb-4">
            <h2 className="text-base font-semibold text-slate-900">Add Job Description</h2>
            <button onClick={() => { setShowForm(false); reset(); }} className="p-1.5 rounded-md hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors"><X className="w-4 h-4" /></button>
          </div>
          <form onSubmit={handleSubmit(d => createMutation.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Job Title <span className="text-red-500">*</span></label>
                <input {...register('title', { required: true })} placeholder="Software Engineer" className="w-full h-10 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Company</label>
                <input {...register('company')} placeholder="Google" className="w-full h-10 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Job Description <span className="text-red-500">*</span></label>
              <textarea {...register('rawText', { required: true })} rows={8} placeholder="Paste the full job description here..." className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors resize-none leading-relaxed" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => { setShowForm(false); reset(); }} className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm">
                {isSubmitting ? 'Saving...' : 'Save Job'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Jobs list */}
      {isLoading ? <TableSkeleton rows={3} /> : jobs.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
          <EmptyState icon={Briefcase} title="No jobs saved" description="Add a job description to get tailored interview questions." action={{ label: 'Add Job', onClick: () => setShowForm(true) }} />
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job, i) => (
            <motion.div key={job._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-5 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0 shadow-sm hidden sm:flex">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-base text-slate-900">{job.title}</p>
                    {job.company && <p className="text-sm text-slate-500 font-medium">{job.company}</p>}
                    <p className="text-xs text-slate-400 mt-1">Saved {formatDate(job.createdAt, 'relative')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 self-end sm:self-auto">
                  {resumes.length > 0 && (
                    <button onClick={() => setComparingJobId(job._id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm" title="Compare with resume">
                      <GitCompare className="w-3.5 h-3.5" />
                      <span>Compare Resume</span>
                    </button>
                  )}
                  <button onClick={() => deleteMutation.mutate(job._id)} className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Resume comparison selector */}
              {comparingJobId === job._id && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="border-t border-gray-100 bg-slate-50 p-5">
                  <p className="text-sm font-semibold text-slate-900 mb-3">Select resume to compare against this job:</p>
                  <div className="space-y-2">
                    {resumes.map(r => (
                      <button key={r._id} onClick={() => compareMutation.mutate({ jobId: job._id, resumeId: r._id })}
                        disabled={compareMutation.isPending}
                        className="w-full text-left p-3 rounded-lg border border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm transition-all text-sm font-medium text-slate-700 disabled:opacity-50 flex items-center justify-between">
                        <span>{r.fileName}</span>
                        {compareMutation.isPending && compareMutation.variables?.resumeId === r._id && (
                          <span className="text-xs text-blue-600 animate-pulse">Analyzing...</span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 text-right">
                    <button onClick={() => setComparingJobId(null)} className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors px-2 py-1">Cancel</button>
                  </div>
                </motion.div>
              )}

              {/* Comparison result */}
              {job.resumeComparison?.analysis && (
                <div className="border-t border-gray-100 p-5 bg-slate-50/50">
                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-slate-900">Resume Match Score</span>
                      <span className={`text-lg font-bold tabular-nums ${job.resumeComparison.analysis.matchPercentage >= 70 ? 'text-green-600' : job.resumeComparison.analysis.matchPercentage >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                        {job.resumeComparison.analysis.matchPercentage}%
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden mb-4 border border-gray-200">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${job.resumeComparison.analysis.matchPercentage}%` }}
                        transition={{ duration: 0.6 }}
                        className={`h-full rounded-full ${
                          job.resumeComparison.analysis.matchPercentage >= 70 ? 'bg-green-500' :
                          job.resumeComparison.analysis.matchPercentage >= 50 ? 'bg-amber-500' : 'bg-red-500'
                        }`} 
                      />
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">{job.resumeComparison.analysis.overallFeedback}</p>
                    
                    {job.resumeComparison.analysis.missingSkills.length > 0 && (
                      <div className="bg-amber-50/50 p-4 rounded-lg border border-amber-100">
                        <p className="text-xs font-semibold text-amber-800 mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
                          <AlertTriangle className="w-3.5 h-3.5" /> Missing Skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {job.resumeComparison.analysis.missingSkills.slice(0, 10).map(s => (
                            <span key={s} className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-white border border-amber-200 text-amber-700 shadow-sm">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
