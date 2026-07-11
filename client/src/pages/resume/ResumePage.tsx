import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { resumeService } from '@/services/resume.service';
import { formatDate, extractErrorMessage } from '@/utils/helpers';
import { TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import {
  FileText, Upload, Trash2, Zap,
  ChevronDown, ChevronUp, ExternalLink, CheckCircle, AlertTriangle
} from 'lucide-react';

export default function ResumePage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumeService.getAll(),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => resumeService.upload(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume uploaded successfully!');
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const analyzeMutation = useMutation({
    mutationFn: (id: string) => resumeService.analyze(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume analyzed!');
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => resumeService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume deleted');
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const onDrop = useCallback((files: File[]) => {
    if (files[0]) uploadMutation.mutate(files[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: uploadMutation.isPending,
  });

  const resumes = data?.resumes || [];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">

      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Resume Manager</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload your resume for AI analysis and personalized interview questions.
        </p>
      </div>

      {/* Upload dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors duration-150 ${
          isDragActive
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-slate-50'
        } ${uploadMutation.isPending ? 'pointer-events-none opacity-70' : ''}`}
      >
        <input {...getInputProps()} />
        {uploadMutation.isPending ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-700">Uploading & parsing PDF…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-slate-50 border border-gray-100 flex items-center justify-center shadow-sm">
              <Upload className="w-6 h-6 text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">
                Drop your resume here, or{' '}
                <span className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">browse</span>
              </p>
              <p className="text-xs text-slate-400 mt-1.5">PDF only · Max 10 MB</p>
            </div>
          </div>
        )}
      </div>

      {/* Resume list */}
      {isLoading ? (
        <TableSkeleton rows={2} />
      ) : resumes.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden p-8">
          <EmptyState
            icon={FileText}
            title="No resumes yet"
            description="Upload your first resume to get started with personalized interview preparation."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {resumes.map((resume, i) => (
            <motion.div
              key={resume._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
            >
              {/* Resume header row */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 hover:bg-slate-50/50 transition-colors">
                <div className="w-12 h-12 rounded-lg bg-slate-50 border border-gray-200 flex items-center justify-center flex-shrink-0 shadow-sm hidden sm:flex">
                  <FileText className="w-5 h-5 text-slate-500" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <p className="font-semibold text-sm text-slate-900 truncate">{resume.fileName}</p>
                    {resume.isPrimary && (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-semibold tracking-wide uppercase">
                        Primary
                      </span>
                    )}
                    {resume.isAnalyzed && resume.analysis && (
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-md font-semibold tracking-wide uppercase ${
                        resume.analysis.atsScore >= 80 ? 'bg-green-50 text-green-700 border border-green-200' :
                        resume.analysis.atsScore >= 60 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        ATS {resume.analysis.atsScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Uploaded {formatDate(resume.createdAt, 'relative')}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <a
                    href={resume.cloudinaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    title="Open PDF"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  {!resume.isAnalyzed && (
                    <button
                      onClick={() => analyzeMutation.mutate(resume._id)}
                      disabled={analyzeMutation.isPending && analyzeMutation.variables === resume._id}
                      className="p-2 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Analyze with AI"
                    >
                      <Zap className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteMutation.mutate(resume._id)}
                    className="p-2 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete resume"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-gray-200 mx-1 hidden sm:block" />
                  <button
                    onClick={() => setExpandedId(expandedId === resume._id ? null : resume._id)}
                    className="p-2 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    {expandedId === resume._id
                      ? <ChevronUp className="w-4 h-4" />
                      : <ChevronDown className="w-4 h-4" />
                    }
                  </button>
                </div>
              </div>

              {/* Expanded analysis */}
              <AnimatePresence>
                {expandedId === resume._id && resume.isAnalyzed && resume.analysis && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden border-t border-gray-100 bg-slate-50/50"
                  >
                    <div className="p-6 space-y-6">

                      {/* ATS Score bar */}
                      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="font-semibold text-slate-900">ATS Match Score</span>
                          <span className={`font-bold tabular-nums ${
                            resume.analysis.atsScore >= 80 ? 'text-green-600' :
                            resume.analysis.atsScore >= 60 ? 'text-amber-600' : 'text-red-600'
                          }`}>{resume.analysis.atsScore}%</span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-gray-200">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${resume.analysis.atsScore}%` }}
                            transition={{ duration: 0.6 }}
                            className={`h-full rounded-full ${
                              resume.analysis.atsScore >= 80 ? 'bg-green-500' :
                              resume.analysis.atsScore >= 60 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                          />
                        </div>
                        <p className="text-sm text-slate-600 mt-4 leading-relaxed">{resume.analysis.overallFeedback}</p>
                      </div>

                      {/* Strengths & Suggestions Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Strengths */}
                        {resume.analysis.strengths.length > 0 && (
                          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-1.5">
                              <CheckCircle className="w-4 h-4 text-green-500" /> Strengths
                            </p>
                            <ul className="space-y-2">
                              {resume.analysis.strengths.map((s) => (
                                <li key={s} className="text-sm text-slate-600 flex items-start gap-2">
                                  <span className="text-green-500 mt-0.5">•</span>{s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Suggestions */}
                        {resume.analysis.suggestions.length > 0 && (
                          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-1.5">
                              <AlertTriangle className="w-4 h-4 text-amber-500" /> Suggestions
                            </p>
                            <ul className="space-y-2">
                              {resume.analysis.suggestions.map((s) => (
                                <li key={s} className="text-sm text-slate-600 flex items-start gap-2">
                                  <span className="text-amber-500 mt-0.5">•</span>{s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Skills */}
                      {resume.parsedData.skills.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 ml-1">
                            Detected Skills
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {resume.parsedData.skills.slice(0, 25).map((s) => (
                              <span key={s} className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-white text-slate-700 border border-gray-200 shadow-sm">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  </motion.div>
                )}

                {expandedId === resume._id && !resume.isAnalyzed && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden border-t border-gray-100"
                  >
                    <div className="p-8 text-center bg-slate-50/50">
                      <p className="text-sm font-medium text-slate-600 mb-4">This resume hasn't been analyzed by AI yet.</p>
                      <button
                        onClick={() => analyzeMutation.mutate(resume._id)}
                        disabled={analyzeMutation.isPending}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
                      >
                        <Zap className="w-4 h-4" />
                        {analyzeMutation.isPending ? 'Analyzing…' : 'Analyze Resume'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
