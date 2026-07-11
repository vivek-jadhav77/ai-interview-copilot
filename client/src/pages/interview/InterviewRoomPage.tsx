import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { interviewService } from '@/services/interview.service';
import { formatDuration, cn, extractErrorMessage, getScoreColor } from '@/utils/helpers';
import {
  Clock, Send, SkipForward, Mic, MicOff, Brain,
  CheckCircle, AlertCircle, Lightbulb
} from 'lucide-react';
import { Feedback } from '@/types/api.types';

interface CurrentQuestion {
  _id: string;
  text: string;
  order: number;
}

interface SessionState {
  _id: string;
  currentQuestionIndex: number;
  totalQuestionsPlanned: number;
}

/* ── Score bar color ──────────────────────────────────────────────── */
const scoreBarColor = (val: number) =>
  val >= 80 ? 'bg-green-500' :
  val >= 60 ? 'bg-amber-500' :
  val >= 40 ? 'bg-orange-500' :
  'bg-red-500';

const scoreTextColor = (val: number) =>
  val >= 80 ? 'text-green-600' :
  val >= 60 ? 'text-amber-600' :
  val >= 40 ? 'text-orange-600' :
  'text-red-600';

export default function InterviewRoomPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const locationState = location.state as {
    currentQuestion: CurrentQuestion;
    session: SessionState;
  } | null;

  const [currentQuestion, setCurrentQuestion] = useState<CurrentQuestion | null>(
    locationState?.currentQuestion || null
  );
  const [session, setSession] = useState<SessionState | null>(locationState?.session || null);
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<Feedback | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timer, setTimer] = useState(0);
  const [questionTimer, setQuestionTimer] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [wordCount, setWordCount] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  // Overall interview timer
  useEffect(() => {
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // Per-question timer
  useEffect(() => {
    setQuestionTimer(0);
    const interval = setInterval(() => setQuestionTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [currentQuestion?._id]);

  // Word count
  useEffect(() => {
    setWordCount(answer.trim().split(/\s+/).filter(Boolean).length);
  }, [answer]);

  // Voice recognition setup
  const setupVoiceRecognition = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        else interimTranscript += event.results[i][0].transcript;
      }
      if (finalTranscript) {
        setAnswer((prev) => prev + (prev ? ' ' : '') + finalTranscript);
        setTranscript('');
      } else {
        setTranscript(interimTranscript);
      }
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
  }, []);

  useEffect(() => {
    setupVoiceRecognition();
    return () => recognitionRef.current?.stop();
  }, [setupVoiceRecognition]);

  const toggleVoice = () => {
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); }
    else { recognitionRef.current?.start(); setIsListening(true); }
  };

  // Fetch interview if no state (page refresh)
  const { data: interviewData } = useQuery({
    queryKey: ['interview', id],
    queryFn: () => interviewService.getById(id!),
    enabled: !!id && !locationState,
  });

  useEffect(() => {
    if (!locationState && interviewData) {
      const questions = interviewData.questions;
      const answers = interviewData.answers;
      const nextUnanswered = questions.find((q) => !answers.some((a) => a.questionId === q._id));
      if (nextUnanswered) {
        setCurrentQuestion({ _id: nextUnanswered._id, text: nextUnanswered.text, order: nextUnanswered.order });
      }
      if (interviewData.session) setSession(interviewData.session as SessionState);
    }
  }, [interviewData, locationState]);

  const handleSubmit = async (skip = false) => {
    if (!currentQuestion || !id) return;
    if (!answer.trim() && !skip) {
      toast.error('Please write an answer or use Skip to move on');
      return;
    }

    setIsSubmitting(true);
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); }

    try {
      const result = await interviewService.submitAnswer(
        id, currentQuestion._id, skip ? '' : answer, transcript || undefined, questionTimer
      );

      setLastFeedback(result.feedback);
      setShowFeedback(true);
      setAnswer('');
      setTranscript('');

      if (result.isComplete) {
        setIsComplete(true);
        toast.success('Interview complete! Generating your report…');
        setTimeout(() => navigate(`/interview/${id}/report`), 2500);
      } else if (result.nextQuestion) {
        setCurrentQuestion(result.nextQuestion);
        if (result.session) setSession(result.session as SessionState);
      }
    } catch (error) {
      toast.error(extractErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinue = () => {
    setShowFeedback(false);
    setLastFeedback(null);
    if (textareaRef.current) textareaRef.current.focus();
  };

  const progress = session
    ? (session.currentQuestionIndex / session.totalQuestionsPlanned) * 100
    : 0;

  /* ── Complete state ─────────────────────────────────────────────── */
  if (isComplete) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-10 rounded-2xl border border-gray-200 shadow-sm text-center max-w-md w-full space-y-4"
        >
          <div className="w-16 h-16 rounded-full bg-green-50 border border-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Interview Complete!</h2>
          <p className="text-slate-500 text-sm">Generating your personalized report…</p>
          <div className="flex items-center justify-center gap-2 pt-4 text-sm font-medium text-slate-400">
            <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            Please wait
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">

      {/* ── Session header bar ─────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900">AI Interviewer</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <div className="flex items-center gap-1.5 font-mono font-medium text-xs bg-slate-50 border border-gray-100 px-2.5 py-1.5 rounded-md shadow-sm">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {formatDuration(timer)}
            </div>
            <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
              Q{(session?.currentQuestionIndex || 0) + 1}/{session?.totalQuestionsPlanned || '?'}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden border border-gray-100">
          <motion.div
            className="h-full bg-blue-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* ── Feedback panel ─────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {showFeedback && lastFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="bg-blue-50/50 rounded-xl border border-blue-100 shadow-sm p-6"
          >
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-blue-100/50">
              <h3 className="font-bold text-base text-blue-900 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-blue-600" />
                AI Feedback
              </h3>
              <span className={`text-3xl font-bold tabular-nums tracking-tight ${scoreTextColor(lastFeedback.scores.overall)}`}>
                {lastFeedback.scores.overall}%
              </span>
            </div>

            {/* Score bars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {Object.entries(lastFeedback.scores)
                .filter(([k]) => k !== 'overall')
                .map(([key, val]) => (
                  <div key={key} className="bg-white p-3 rounded-lg border border-blue-50 shadow-sm">
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-slate-600 font-medium capitalize">{key}</span>
                      <span className="font-bold text-slate-900">{val}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden border border-gray-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${val}%` }}
                        transition={{ duration: 0.5 }}
                        className={`h-full rounded-full ${scoreBarColor(val as number)}`}
                      />
                    </div>
                  </div>
                ))
              }
            </div>

            <div className="bg-white p-5 rounded-lg border border-blue-50 shadow-sm mb-5">
              <p className="text-sm text-slate-700 leading-relaxed font-medium">{lastFeedback.overallFeedback}</p>
            </div>

            {lastFeedback.missingPoints.length > 0 && (
              <div className="mb-6 bg-amber-50/50 p-4 rounded-lg border border-amber-100">
                <p className="text-xs font-bold text-amber-800 mb-2 flex items-center gap-1.5 uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4" /> Missing Points
                </p>
                <ul className="space-y-1.5">
                  {lastFeedback.missingPoints.slice(0, 4).map((p, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                      <span className="text-amber-500 mt-0.5">•</span>{p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={handleContinue}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
            >
              Continue to Next Question
              <SkipForward className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Question + answer ──────────────────────────────────────── */}
      {!showFeedback && currentQuestion && (
        <motion.div
          key={currentQuestion._id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Question card */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wider bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-md shadow-sm">
                Question {currentQuestion.order + 1}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono font-medium">
                <Clock className="w-3.5 h-3.5" />
                {formatDuration(questionTimer)}
              </div>
            </div>
            <p className="text-lg sm:text-xl leading-relaxed font-semibold text-slate-900">
              {currentQuestion.text}
            </p>
          </div>

          {/* Answer card */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="text-sm font-bold text-slate-900 uppercase tracking-wider">Your Answer</label>
              <div className="flex items-center gap-3">
                {isListening && (
                  <span className="text-xs text-red-600 font-semibold flex items-center gap-1.5 bg-red-50 border border-red-100 px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />
                    Recording...
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleVoice}
                  className={cn(
                    'p-2 rounded-lg transition-colors text-sm font-medium border shadow-sm flex items-center gap-2',
                    isListening
                      ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                      : 'bg-white border-gray-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  )}
                  title={isListening ? 'Stop recording' : 'Start voice input'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span className="hidden sm:inline">{isListening ? 'Stop' : 'Voice Input'}</span>
                </button>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              value={answer + transcript}
              onChange={(e) => setAnswer(e.target.value.slice(0, answer.length + 1))}
              placeholder="Type your answer here… Be thorough and use specific examples from your experience."
              className="w-full min-h-[240px] p-4 rounded-xl border border-gray-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 focus-visible:bg-white transition-all resize-y leading-relaxed"
              disabled={isSubmitting}
              onInput={(e) => {
                const ta = e.target as HTMLTextAreaElement;
                if (!transcript) setAnswer(ta.value);
              }}
            />

            {isListening && transcript && (
              <div className="p-3 bg-slate-50 border border-gray-200 rounded-lg">
                <p className="text-sm text-slate-600 italic flex gap-2">
                  <span>🎤</span> {transcript}
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-gray-100">
              <span className="text-xs font-medium text-slate-400">
                {wordCount} word{wordCount !== 1 ? 's' : ''} · {answer.length} characters
              </span>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 bg-white text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
                >
                  <SkipForward className="w-4 h-4" />
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit(false)}
                  disabled={isSubmitting || !answer.trim()}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {isSubmitting ? 'Evaluating…' : 'Submit Answer'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
