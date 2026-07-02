import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { resumeService } from '@/services/resume.service';
import { formatDate, extractErrorMessage, getScoreBadgeClass } from '@/utils/helpers';
import { TableSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { FileText, Upload, Trash2, Star, Zap, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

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
      toast.success('Resume analyzed by AI!');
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
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1 text-foreground">Resume Manager</h1>
        <p className="text-muted-foreground text-sm">Upload your resume to get AI-powered analysis and personalized interview questions</p>
      </motion.div>

      {/* Upload dropzone */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200 ${
            isDragActive ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-white/10 bg-[#161B22] hover:border-primary/40 hover:bg-white/5'
          }`}
        >
        <input {...getInputProps()} />
        {uploadMutation.isPending ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <p className="text-sm font-medium">Uploading & parsing PDF...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Upload className="w-7 h-7 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Drop your resume here, or <span className="text-primary">browse</span></p>
              <p className="text-sm text-muted-foreground mt-1">PDF files only · Max 10MB</p>
            </div>
          </div>
        )}
        </div>
      </motion.div>

      {/* Resume list */}
      {isLoading ? <TableSkeleton rows={2} /> : resumes.length === 0 ? (
        <EmptyState icon={FileText} title="No resumes yet" description="Upload your first resume to get started with AI-powered interview preparation." />
      ) : (
        <div className="space-y-4">
          {resumes.map((resume, i) => (
            <motion.div
              key={resume._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="app-card overflow-hidden"
            >
              {/* Resume header */}
              <div className="flex items-center gap-4 p-5">
                <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0 border border-red-500/20">
                  <FileText className="w-5 h-5 text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm truncate text-foreground">{resume.fileName}</p>
                    {resume.isPrimary && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">Primary</span>
                    )}
                    {resume.isAnalyzed && resume.analysis && (
                      <span className={`text-xs score-badge ${getScoreBadgeClass(resume.analysis.atsScore)}`}>
                        ATS: {resume.analysis.atsScore}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatDate(resume.createdAt, 'relative')}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <a href={resume.cloudinaryUrl} target="_blank" rel="noopener noreferrer"
                    className="p-2 rounded-lg hover:bg-white/5 transition-colors text-muted-foreground hover:text-foreground">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  {!resume.isAnalyzed && (
                    <button
                      onClick={() => analyzeMutation.mutate(resume._id)}
                      disabled={analyzeMutation.isPending && analyzeMutation.variables === resume._id}
                      className="p-2 rounded-lg hover:bg-white/5 transition-colors text-muted-foreground hover:text-primary"
                      title="Analyze with AI"
                    >
                      <Zap className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteMutation.mutate(resume._id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 transition-colors text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setExpandedId(expandedId === resume._id ? null : resume._id)}
                    className="p-2 rounded-lg hover:bg-white/5 transition-colors text-muted-foreground"
                  >
                    {expandedId === resume._id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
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
                    className="overflow-hidden border-t border-white/10"
                  >
                    <div className="p-5 space-y-5">
                      {/* ATS Score */}
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="font-medium text-foreground">ATS Score</span>
                          <span className={`font-bold ${resume.analysis.atsScore >= 80 ? 'text-emerald-500' : resume.analysis.atsScore >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
                            {resume.analysis.atsScore}%
                          </span>
                        </div>
                        <div className="h-2 bg-border rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${resume.analysis.atsScore}%` }}
                            className={`h-full rounded-full ${resume.analysis.atsScore >= 80 ? 'bg-emerald-500' : resume.analysis.atsScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">{resume.analysis.overallFeedback}</p>
                      </div>

                      {/* Skills */}
                      {resume.parsedData.skills.length > 0 && (
                        <div>
                          <p className="text-xs font-medium mb-2 text-muted-foreground uppercase tracking-wide">Detected Skills</p>
                          <div className="flex flex-wrap gap-1.5">
                            {resume.parsedData.skills.slice(0, 20).map(s => (
                              <span key={s} className="tag">{s}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Strengths */}
                      {resume.analysis.strengths.length > 0 && (
                        <div>
                          <p className="text-xs font-medium mb-2 text-emerald-500 uppercase tracking-wide">Strengths</p>
                          <ul className="space-y-1">
                            {resume.analysis.strengths.map(s => (
                              <li key={s} className="text-xs text-muted-foreground flex gap-1.5">
                                <span className="text-emerald-500">✓</span><span className="text-foreground">{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Suggestions */}
                      {resume.analysis.suggestions.length > 0 && (
                        <div>
                          <p className="text-xs font-medium mb-2 text-orange-500 uppercase tracking-wide">ATS Suggestions</p>
                          <ul className="space-y-1">
                            {resume.analysis.suggestions.map(s => (
                              <li key={s} className="text-xs text-muted-foreground flex gap-1.5">
                                <span className="text-orange-500">→</span><span className="text-foreground">{s}</span>
                              </li>
                            ))}
                          </ul>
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
                    className="border-t border-white/10 p-5 text-center"
                  >
                    <p className="text-sm text-muted-foreground mb-3">This resume hasn't been analyzed yet.</p>
                    <button
                      onClick={() => analyzeMutation.mutate(resume._id)}
                      disabled={analyzeMutation.isPending}
                      className="btn-primary inline-flex"
                    >
                      <Zap className="w-4 h-4" />
                      {analyzeMutation.isPending ? 'Analyzing...' : 'Analyze with AI'}
                    </button>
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
