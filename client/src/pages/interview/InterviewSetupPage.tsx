import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  INTERVIEW_TYPES, DIFFICULTY_OPTIONS, MODE_OPTIONS, COMPANY_PRESETS, QUESTION_COUNTS,
} from '@/constants/config';
import { interviewService } from '@/services/interview.service';
import { resumeService, jobService } from '@/services/resume.service';
import { capitalizeFirst, cn, extractErrorMessage } from '@/utils/helpers';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { CompanyPreset, InterviewType, InterviewDifficulty, InterviewMode } from '@/types/api.types';

const schema = z.object({
  type: z.string().min(1, 'Select an interview type'),
  difficulty: z.string().min(1),
  mode: z.string().min(1),
  companyPreset: z.string().default('generic'),
  resumeId: z.string().optional(),
  jobDescriptionId: z.string().optional(),
  totalQuestions: z.number().int().min(3).max(20).default(8),
});

type FormData = z.infer<typeof schema>;

const STEPS = ['Interview Type', 'Difficulty & Mode', 'Company Style', 'Personalize'];

export default function InterviewSetupPage() {
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const { register, watch, setValue, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { companyPreset: 'generic', totalQuestions: 8, mode: 'practice', difficulty: 'medium' },
  });

  const selectedType = watch('type');
  const selectedDifficulty = watch('difficulty');
  const selectedMode = watch('mode');
  const selectedCompany = watch('companyPreset');
  const totalQuestions = watch('totalQuestions');

  const { data: resumesData } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumeService.getAll(),
  });

  const { data: jobsData } = useQuery({
    queryKey: ['jobs'],
    queryFn: () => jobService.getAll(),
  });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const result = await interviewService.create({
        type: data.type as InterviewType,
        difficulty: data.difficulty as InterviewDifficulty,
        mode: data.mode as InterviewMode,
        companyPreset: data.companyPreset as CompanyPreset,
        resumeId: data.resumeId,
        jobDescriptionId: data.jobDescriptionId,
        totalQuestions: data.totalQuestions,
      });
      toast.success('Interview started! Good luck! 🎯');
      navigate(`/interview/${result.interview._id}/room`, {
        state: { currentQuestion: result.currentQuestion, session: result.session },
      });
    } catch (error) {
      toast.error(extractErrorMessage(error));
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return !!selectedType;
    if (step === 1) return !!selectedDifficulty && !!selectedMode;
    return true;
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-bold mb-1 text-foreground">Set Up Your Interview</h1>
        <p className="text-muted-foreground text-sm">Personalize your AI interview session in a few steps</p>
      </motion.div>

      {/* Progress */}
      <div className="flex gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1 flex flex-col gap-1.5">
            <div className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              i <= step ? 'bg-primary' : 'bg-border'
            )} />
            <span className={cn('text-xs', i === step ? 'text-primary font-medium' : 'text-muted-foreground')}>{s}</span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait">
          {/* Step 0: Interview Type */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="space-y-3"
            >
              <h2 className="font-semibold text-lg mb-4 text-foreground">What type of interview?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INTERVIEW_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setValue('type', type.value)}
                    className={cn(
                      'flex items-start gap-3 p-4 rounded-xl border text-left transition-all',
                      selectedType === type.value
                        ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-primary/50'
                        : 'border-white/10 bg-[#161B22] hover:border-white/20 hover:bg-white/5'
                    )}
                  >
                    <span className="text-2xl flex-shrink-0">{type.icon}</span>
                    <div>
                      <p className="font-medium text-sm text-foreground">{type.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{type.description}</p>
                    </div>
                  </button>
                ))}
              </div>
              {errors.type && <p className="text-xs text-red-400">{errors.type.message}</p>}
            </motion.div>
          )}

          {/* Step 1: Difficulty & Mode */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-semibold text-lg mb-4 text-foreground">Difficulty Level</h2>
                <div className="grid grid-cols-3 gap-3">
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => setValue('difficulty', d.value)}
                      className={cn(
                        'p-4 rounded-xl border text-center transition-all font-medium',
                        selectedDifficulty === d.value
                          ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-primary/50'
                          : 'border-white/10 bg-[#161B22] hover:border-white/20'
                      )}
                    >
                      <span className={cn('text-lg font-bold block mb-1', d.color)}>{d.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="font-semibold text-lg mb-4 text-foreground">Interview Mode</h2>
                <div className="space-y-3">
                  {MODE_OPTIONS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setValue('mode', m.value)}
                      className={cn(
                        'w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all',
                        selectedMode === m.value
                          ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-primary/50'
                          : 'border-white/10 bg-[#161B22] hover:border-white/20'
                      )}
                    >
                      <span className="text-2xl">{m.icon}</span>
                      <div>
                        <p className="font-medium text-sm text-foreground">{m.label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{m.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h2 className="font-semibold text-lg mb-4 text-foreground">Number of Questions: <span className="text-primary">{totalQuestions}</span></h2>
                <input type="range" min={3} max={20} step={1} value={totalQuestions}
                  onChange={(e) => setValue('totalQuestions', parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>3 questions</span><span>20 questions</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Company Preset */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
            >
              <h2 className="font-semibold text-lg mb-4 text-foreground">Interview Style</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COMPANY_PRESETS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setValue('companyPreset', c.value)}
                    className={cn(
                      'flex items-start gap-3 p-4 rounded-xl border text-left transition-all',
                      selectedCompany === c.value
                        ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-primary/50'
                        : 'border-white/10 bg-[#161B22] hover:border-white/20'
                    )}
                  >
                    <span className="text-2xl">{c.logo}</span>
                    <div>
                      <p className="font-medium text-sm text-foreground">{c.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 3: Personalize */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-semibold text-lg mb-2 text-foreground">Select Resume (Optional)</h2>
                <p className="text-sm text-muted-foreground mb-4">Questions will be personalized to your skills and experience</p>
                {(resumesData?.resumes || []).length === 0 ? (
                  <div className="app-card p-6 text-center">
                    <p className="text-sm text-muted-foreground">No resumes uploaded yet.</p>
                    <button type="button" onClick={() => navigate('/resume')} className="text-primary text-sm hover:underline mt-1">
                      Upload a resume first →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 p-3 rounded-xl border border-white/10 app-card cursor-pointer hover:border-primary/40 transition-colors">
                      <input type="radio" value="" {...register('resumeId')} className="accent-primary" />
                      <span className="text-sm text-foreground">No resume (generic questions)</span>
                    </label>
                    {resumesData?.resumes.map((r) => (
                      <label key={r._id} className="flex items-center gap-2 p-3 rounded-xl border border-white/10 app-card cursor-pointer hover:border-primary/40 transition-colors">
                        <input type="radio" value={r._id} {...register('resumeId')} className="accent-primary" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{r.fileName}</p>
                          {r.isAnalyzed && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {r.parsedData.skills.slice(0, 4).join(', ')}...
                            </p>
                          )}
                        </div>
                        {r.isPrimary && <span className="ml-auto text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full font-medium">Primary</span>}
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-semibold text-lg mb-2 text-foreground">Select Job Description (Optional)</h2>
                <p className="text-sm text-muted-foreground mb-4">Tailors questions to the specific role you're applying for</p>
                {(jobsData?.jobs || []).length === 0 ? (
                  <div className="app-card p-6 text-center">
                    <p className="text-sm text-muted-foreground">No job descriptions saved yet.</p>
                    <button type="button" onClick={() => navigate('/jobs')} className="text-primary text-sm hover:underline mt-1">
                      Add a job description →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 p-3 rounded-xl border border-white/10 app-card cursor-pointer hover:border-primary/40 transition-colors">
                      <input type="radio" value="" {...register('jobDescriptionId')} className="accent-primary" />
                      <span className="text-sm text-foreground">No job description</span>
                    </label>
                    {jobsData?.jobs.map((j) => (
                      <label key={j._id} className="flex items-center gap-2 p-3 rounded-xl border border-white/10 app-card cursor-pointer hover:border-primary/40 transition-colors">
                        <input type="radio" value={j._id} {...register('jobDescriptionId')} className="accent-primary" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{j.title}</p>
                          {j.company && <p className="text-xs text-muted-foreground mt-0.5">{j.company}</p>}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="rounded-xl p-5 border border-primary/20 bg-primary/5">
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-sm text-foreground">Interview Summary</span>
                </div>
                <div className="grid grid-cols-2 gap-y-2 text-sm">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-medium text-foreground">{capitalizeFirst(selectedType || '—')}</span>
                  <span className="text-muted-foreground">Difficulty:</span>
                  <span className="font-medium text-foreground">{capitalizeFirst(selectedDifficulty || '—')}</span>
                  <span className="text-muted-foreground">Mode:</span>
                  <span className="font-medium text-foreground">{capitalizeFirst(selectedMode || '—')}</span>
                  <span className="text-muted-foreground">Style:</span>
                  <span className="font-medium text-foreground">{capitalizeFirst(selectedCompany || 'Generic')}</span>
                  <span className="text-muted-foreground">Questions:</span>
                  <span className="font-medium text-foreground">{totalQuestions}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            type="button"
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="btn-secondary flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => { if (canProceed()) setStep(s => s + 1); else toast.error('Please complete this step first'); }}
              className="btn-primary flex items-center gap-2"
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                  Starting interview...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  Start Interview
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
