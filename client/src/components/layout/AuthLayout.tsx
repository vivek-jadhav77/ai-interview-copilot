/**
 * AuthLayout — shared wrapper for Login, Signup, Forgot Password, Reset Password.
 *
 * Design: clean white form panel (full-width on mobile, right-side on desktop)
 * with a minimal left info panel in very light gray — no dark backgrounds,
 * no glassmorphism. Inspired by Clerk, Vercel, and Linear auth pages.
 */

import { Link } from 'react-router-dom';
import { Zap, CheckCircle } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const TRUST_POINTS = [
  'Interviews personalized to your resume',
  'Structured AI feedback after every answer',
  'Progress tracked across all sessions',
  '5 free interviews — no credit card needed',
];

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex bg-white">

      {/* ── Left panel — visible only on lg+ ─────────────────────── */}
      <aside className="hidden lg:flex flex-col justify-between w-[440px] flex-shrink-0 bg-slate-50 border-r border-gray-200 px-12 py-12">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center flex-shrink-0">
            <Zap className="w-3.5 h-3.5 text-white" aria-hidden />
          </div>
          <span className="font-semibold text-sm text-slate-900">InterviewAI</span>
        </Link>

        {/* Middle content */}
        <div className="space-y-8">
          {/* Headline */}
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight leading-snug mb-3">
              The interview practice platform engineers trust.
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              AI-powered practice sessions that adapt to your resume and give you
              real structured feedback — just like talking to an actual interviewer.
            </p>
          </div>

          {/* Feature bullets */}
          <ul className="space-y-3">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" aria-hidden />
                {point}
              </li>
            ))}
          </ul>

          {/* Testimonial */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <svg key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" viewBox="0 0 24 24" aria-hidden>
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              "This is the most realistic AI interview practice I've tried.
              The follow-up questions feel exactly like what real interviewers ask."
            </p>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold text-violet-700 flex-shrink-0">
                PS
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900">Priya Sharma</p>
                <p className="text-xs text-slate-500">Software Engineer, Google</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-slate-400">© 2024 InterviewAI</p>
      </aside>

      {/* ── Right panel — the form ─────────────────────────────────── */}
      <main className="flex-1 flex flex-col">

        {/* Mobile top bar */}
        <div className="flex items-center h-14 px-6 border-b border-gray-200 lg:hidden">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" aria-hidden />
            </div>
            <span className="font-semibold text-sm text-slate-900">InterviewAI</span>
          </Link>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">

            {/* Heading */}
            <div className="mb-7">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-1.5">
                {title}
              </h1>
              <p className="text-sm text-slate-500">{subtitle}</p>
            </div>

            {/* Slot for the form */}
            {children}
          </div>
        </div>

        {/* Bottom back-to-site link */}
        <div className="px-6 pb-6 text-center">
          <Link to="/" className="text-xs text-slate-400 hover:text-slate-600 transition-colors">
            ← Back to InterviewAI.com
          </Link>
        </div>
      </main>
    </div>
  );
}
