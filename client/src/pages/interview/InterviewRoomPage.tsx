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
          className="text-center space-y-4"
        >
          <div className="w-16 h-16 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Interview Complete!</h2>
          <p className="text-slate-500">Generating your personalized report…</p>
          <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
            <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            Please wait
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">

      {/* ── Session header bar ─────────────────────────────────────── */}
      <div className="app-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center">
              <Brain className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-sm text-slate-900">AI Interviewer</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <div className="flex items-center gap-1.5 font-mono text-xs bg-slate-100 px-2.5 py-1 rounded-md">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(timer)}
            </div>
            <span className="text-xs font-medium text-slate-700">
              Q{(session?.currentQuestionIndex || 0) + 1}/{session?.totalQuestionsPlanned || '?'}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-blue-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* ── Feedback panel ─────────────────────────────────────────── */}
      <AnimatePresence>
        {showFeedback && lastFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="app-card p-6 border-blue-200 bg-blue-50"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                AI Feedback
              </h3>
              <span className={`text-2xl font-bold tabular-nums ${scoreTextColor(lastFeedback.scores.overall)}`}>
                {lastFeedback.scores.overall}%
              </span>
            </div>

            {/* Score bars */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {Object.entries(lastFeedback.scores)
                .filter(([k]) => k !== 'overall')
                .map(([key, val]) => (
                  <div key={key}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500 capitalize">{key}</span>
                      <span className="font-medium text-slate-700">{val}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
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

            <p className="text-sm text-slate-600 mb-4 leading-relaxed">{lastFeedback.overallFeedback}</p>

            {lastFeedback.missingPoints.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-amber-700 mb-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Missing Points
                </p>
                <ul className="space-y-1">
                  {lastFeedback.missingPoints.slice(0, 3).map((p, i) => (
                    <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                      <span className="text-amber-500 mt-0.5">•</span>{p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={handleContinue}
              className="btn-primary w-full justify-center"
            >
              Continue to Next Question →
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
          className="space-y-4"
        >
          {/* Question card */}
          <div className="app-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                Question {currentQuestion.order + 1}
              </span>
              <div className="flex items-center gap-1 text-xs text-slate-400 font-mono">
                <Clock className="w-3 h-3" />
                {formatDuration(questionTimer)}
              </div>
            </div>
            <p className="text-base leading-relaxed font-medium text-slate-900">
              {currentQuestion.text}
            </p>
          </div>

          {/* Answer card */}
          <div className="app-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-900">Your Answer</label>
              <div className="flex items-center gap-2">
                {isListening && (
                  <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse inline-block" />
                    Recording
                  </span>
                )}
                <button
                  type="button"
                  onClick={toggleVoice}
                  className={cn(
                    'p-1.5 rounded-md transition-colors text-sm',
                    isListening
                      ? 'bg-red-50 text-red-500 border border-red-200'
                      : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                  )}
                  title={isListening ? 'Stop recording' : 'Start voice input'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              value={answer + transcript}
              onChange={(e) => setAnswer(e.target.value.slice(0, answer.length + 1))}
              placeholder="Type your answer here… Be thorough and use specific examples from your experience."
              className="answer-editor"
              disabled={isSubmitting}
              onInput={(e) => {
                const ta = e.target as HTMLTextAreaElement;
                if (!transcript) setAnswer(ta.value);
              }}
            />

            {isListening && transcript && (
              <p className="text-xs text-slate-400 italic">🎤 {transcript}</p>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-400">
                {wordCount} word{wordCount !== 1 ? 's' : ''} · {answer.length} characters
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSubmit(true)}
                  disabled={isSubmitting}
                  className="btn-secondary"
                >
                  <SkipForward className="w-4 h-4" />
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit(false)}
                  disabled={isSubmitting || !answer.trim()}
                  className="btn-primary"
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
