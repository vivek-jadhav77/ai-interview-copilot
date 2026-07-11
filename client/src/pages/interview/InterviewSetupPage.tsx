import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  INTERVIEW_TYPES, DIFFICULTY_OPTIONS, MODE_OPTIONS, COMPANY_PRESETS,
} from '@/constants/config';
import { interviewService } from '@/services/interview.service';
import { resumeService, jobService } from '@/services/resume.service';
import { capitalizeFirst, cn, extractErrorMessage } from '@/utils/helpers';
import { ChevronLeft, ChevronRight, Zap, CheckCircle } from 'lucide-react';
import { CompanyPreset, InterviewType, InterviewDifficulty, InterviewMode } from '@/types/api.types';

const schema = z.object({
  type:              z.string().min(1, 'Select an interview type'),
  difficulty:        z.string().min(1),
  mode:              z.string().min(1),
  companyPreset:     z.string().default('generic'),
  resumeId:          z.string().optional(),
  jobDescriptionId:  z.string().optional(),
  totalQuestions:    z.number().int().min(3).max(20).default(8),
});

type FormData = z.infer<typeof schema>;

const STEPS = ['Interview Type', 'Difficulty & Mode', 'Company Style', 'Personalize'];

/* ── Option card — used for type / company / mode selection ──────── */
const OptionCard = ({
  selected, onClick, children,
}: { selected: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      'text-left p-4 rounded-xl border transition-colors duration-150 w-full',
      selected
        ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600 ring-offset-0'
        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-slate-50'
    )}
  >
    {children}
  </button>
);

export default function InterviewSetupPage() {
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const { register, watch, setValue, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { companyPreset: 'generic', totalQuestions: 8, mode: 'practice', difficulty: 'medium' },
  });

  const selectedType       = watch('type');
  const selectedDifficulty = watch('difficulty');
  const selectedMode       = watch('mode');
  const selectedCompany    = watch('companyPreset');
  const totalQuestions     = watch('totalQuestions');

  const { data: resumesData } = useQuery({ queryKey: ['resumes'],  queryFn: () => resumeService.getAll() });
  const { data: jobsData }    = useQuery({ queryKey: ['jobs'],     queryFn: () => jobService.getAll() });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const result = await interviewService.create({
        type:             data.type as InterviewType,
        difficulty:       data.difficulty as InterviewDifficulty,
        mode:             data.mode as InterviewMode,
        companyPreset:    data.companyPreset as CompanyPreset,
        resumeId:         data.resumeId,
        jobDescriptionId: data.jobDescriptionId,
        totalQuestions:   data.totalQuestions,
      });
      toast.success('Interview started! Good luck!');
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
    <div className="max-w-2xl mx-auto">

      {/* Page header */}
      <div className="mb-7">
        <h1 className="text-xl font-bold text-slate-900 mb-1">Set Up Your Interview</h1>
        <p className="text-sm text-slate-500">Configure your AI practice session in a few steps.</p>
      </div>

      {/* Step progress */}
      <div className="mb-8">
        <div className="flex gap-2 mb-2">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={cn(
                'h-1 flex-1 rounded-full transition-colors duration-300',
                i <= step ? 'bg-blue-600' : 'bg-gray-200'
              )}
            />
          ))}
        </div>
        <div className="flex justify-between">
          {STEPS.map((s, i) => (
            <span key={s} className={cn(
              'text-xs transition-colors',
              i === step ? 'text-blue-600 font-semibold' : 'text-slate-400'
            )}>
              {s}
            </span>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait">

          {/* Step 0 — Interview Type */}
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 mb-3">What type of interview?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {INTERVIEW_TYPES.map((type) => (
                  <OptionCard key={type.value} selected={selectedType === type.value} onClick={() => setValue('type', type.value)}>
                    <div className="flex items-start gap-3">
                      <span className="text-xl flex-shrink-0">{type.icon}</span>
                      <div>
                        <p className="font-medium text-sm text-slate-900">{type.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{type.description}</p>
                      </div>
                    </div>
                  </OptionCard>
                ))}
              </div>
              {errors.type && <p className="text-xs text-red-500">{errors.type.message}</p>}
            </motion.div>
          )}

          {/* Step 1 — Difficulty & Mode */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-3">Difficulty Level</h2>
                <div className="grid grid-cols-3 gap-2.5">
                  {DIFFICULTY_OPTIONS.map((d) => (
                    <OptionCard key={d.value} selected={selectedDifficulty === d.value} onClick={() => setValue('difficulty', d.value)}>
                      <p className={cn('text-base font-bold text-center', d.color)}>{d.label}</p>
                    </OptionCard>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-3">Interview Mode</h2>
                <div className="space-y-2.5">
                  {MODE_OPTIONS.map((m) => (
                    <OptionCard key={m.value} selected={selectedMode === m.value} onClick={() => setValue('mode', m.value)}>
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{m.icon}</span>
                        <div>
                          <p className="font-medium text-sm text-slate-900">{m.label}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>
                        </div>
                      </div>
                    </OptionCard>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-1">
                  Number of Questions: <span className="text-blue-600">{totalQuestions}</span>
                </h2>
                <input
                  type="range" min={3} max={20} step={1} value={totalQuestions}
                  onChange={(e) => setValue('totalQuestions', parseInt(e.target.value))}
                  className="w-full accent-blue-600 mt-2"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>3 questions</span><span>20 questions</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2 — Company Style */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
              <h2 className="text-base font-semibold text-slate-900 mb-3">Interview Style</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {COMPANY_PRESETS.map((c) => (
                  <OptionCard key={c.value} selected={selectedCompany === c.value} onClick={() => setValue('companyPreset', c.value)}>
                    <div className="flex items-start gap-3">
                      <span className="text-xl flex-shrink-0">{c.logo}</span>
                      <div>
                        <p className="font-medium text-sm text-slate-900">{c.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{c.description}</p>
                      </div>
                    </div>
                  </OptionCard>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 3 — Personalize */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="space-y-6">

              {/* Resume */}
              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-1">Select Resume <span className="text-slate-400 font-normal text-sm">(optional)</span></h2>
                <p className="text-xs text-slate-500 mb-3">Questions will be tailored to your skills and experience.</p>
                {(resumesData?.resumes || []).length === 0 ? (
                  <div className="app-card p-5 text-center">
                    <p className="text-sm text-slate-500">No resumes uploaded yet.</p>
                    <button type="button" onClick={() => navigate('/resume')} className="text-blue-600 text-sm hover:underline mt-1">
                      Upload a resume first →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {[{ _id: '', fileName: 'No resume (generic questions)', isAnalyzed: false, isPrimary: false, parsedData: { skills: [] } },
                      ...(resumesData?.resumes || [])].map((r) => (
                      <label key={r._id || 'none'} className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-white cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-colors">
                        <input type="radio" value={r._id} {...register('resumeId')} className="accent-blue-600 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900">{r.fileName}</p>
                          {r.isAnalyzed && r.parsedData.skills.length > 0 && (
                            <p className="text-xs text-slate-500 mt-0.5 truncate">
                              {r.parsedData.skills.slice(0, 4).join(', ')}…
                            </p>
                          )}
                        </div>
                        {r.isPrimary && <span className="ml-auto text-xs text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full font-medium flex-shrink-0">Primary</span>}
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Job description */}
              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-1">Select Job Description <span className="text-slate-400 font-normal text-sm">(optional)</span></h2>
                <p className="text-xs text-slate-500 mb-3">Tailors questions to the specific role you're applying for.</p>
                {(jobsData?.jobs || []).length === 0 ? (
                  <div className="app-card p-5 text-center">
                    <p className="text-sm text-slate-500">No job descriptions saved yet.</p>
                    <button type="button" onClick={() => navigate('/jobs')} className="text-blue-600 text-sm hover:underline mt-1">
                      Add a job description →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {[{ _id: '', title: 'No job description', company: '' }, ...(jobsData?.jobs || [])].map((j) => (
                      <label key={j._id || 'none'} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-white cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-colors">
                        <input type="radio" value={j._id} {...register('jobDescriptionId')} className="accent-blue-600" />
                        <div>
                          <p className="text-sm font-medium text-slate-900">{j.title}</p>
                          {j.company && <p className="text-xs text-slate-500">{j.company}</p>}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Summary */}
              <div className="rounded-xl p-4 border border-gray-200 bg-slate-50">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span className="font-semibold text-sm text-slate-900">Interview Summary</span>
                </div>
                <div className="grid grid-cols-2 gap-y-2 text-sm">
                  {[
                    ['Type',        capitalizeFirst(selectedType || '—')],
                    ['Difficulty',  capitalizeFirst(selectedDifficulty || '—')],
                    ['Mode',        capitalizeFirst(selectedMode || '—')],
                    ['Style',       capitalizeFirst(selectedCompany || 'Generic')],
                    ['Questions',   totalQuestions],
                  ].map(([k, v]) => (
                    <>
                      <span key={`k-${k}`} className="text-slate-500">{k}:</span>
                      <span key={`v-${k}`} className="font-medium text-slate-900">{v}</span>
                    </>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-5 border-t border-gray-200">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="btn-secondary flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => { if (canProceed()) setStep((s) => s + 1); else toast.error('Please complete this step first.'); }}
              className="btn-primary"
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Starting…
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
