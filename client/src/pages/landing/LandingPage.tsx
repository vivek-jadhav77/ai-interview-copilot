import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Zap, Brain, Target, TrendingUp, CheckCircle,
  Star, ChevronDown, MessageSquare, BarChart3, Shield,
  Users, Clock, Play
} from 'lucide-react';

/* ────────────────────────────────────────────────────────────────
   DATA — unchanged from original
──────────────────────────────────────────────────────────────── */

const FEATURES = [
  {
    icon: Brain,
    title: 'Conversational AI interviews',
    description: 'The AI asks one question at a time, generates context-aware follow-ups based on your answers, and remembers the entire conversation.',
  },
  {
    icon: Target,
    title: 'Personalized to your resume',
    description: 'Questions are generated from your actual resume, skills, and job description — never generic. Every session is tailored to you.',
  },
  {
    icon: MessageSquare,
    title: 'Structured AI feedback',
    description: 'Instant feedback on every answer: technical accuracy, communication quality, completeness, grammar, and specific improvement suggestions.',
  },
  {
    icon: TrendingUp,
    title: 'Progress tracking',
    description: 'Track improvement across sessions. See exactly where you\'re getting better and where you still need work.',
  },
  {
    icon: BarChart3,
    title: 'Detailed session reports',
    description: 'Comprehensive reports with topic scores, weak areas, strong areas, and a personalized learning path after every interview.',
  },
  {
    icon: Shield,
    title: 'Company-style presets',
    description: 'Practice in the style of Google, Microsoft, Amazon, Meta, Atlassian, or Startup interviews — difficulty and style adjusted accordingly.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Software Engineer, Google',
    initials: 'PS',
    color: 'bg-violet-100 text-violet-700',
    text: "This is the most realistic AI interview practice I've tried. The follow-up questions feel exactly like what real interviewers ask.",
    rating: 5,
  },
  {
    name: 'Alex Chen',
    role: 'Frontend Engineer, Meta',
    initials: 'AC',
    color: 'bg-blue-100 text-blue-700',
    text: 'The personalized feedback helped me identify exactly where I was weak. My interview confidence improved dramatically in two weeks.',
    rating: 5,
  },
  {
    name: 'Marcus Williams',
    role: 'Full Stack Developer, Startup',
    initials: 'MW',
    color: 'bg-emerald-100 text-emerald-700',
    text: "Questions about my actual projects made practice feel genuinely relevant. I stopped dreading interviews after using this for a week.",
    rating: 5,
  },
];

const PRICING = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Get started with no commitment',
    features: ['5 interviews per month', 'Basic AI feedback', 'Resume analysis', 'Interview history'],
    cta: 'Get started free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    description: 'For serious job seekers',
    features: ['Unlimited interviews', 'Advanced AI feedback', 'Company-style presets', 'Priority AI model', 'PDF export', 'Analytics dashboard'],
    cta: 'Start free trial',
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$49',
    period: '/month',
    description: 'For teams and bootcamps',
    features: ['Everything in Pro', 'Up to 5 members', 'Admin dashboard', 'Team analytics', 'Priority support', 'Custom presets'],
    cta: 'Contact sales',
    highlighted: false,
  },
];

const FAQ = [
  {
    q: 'How does the conversational AI interview work?',
    a: "Our AI acts as a real interviewer — asking one question at a time, analyzing your response, and either asking a context-aware follow-up or moving to the next topic. The AI remembers everything you've said in the session.",
  },
  {
    q: 'How are questions personalized to my resume?',
    a: "Upload your resume and paste a job description. The AI extracts your skills, projects, and experience, then generates questions specifically around your background — asking about technologies you've used and projects you've built.",
  },
  {
    q: 'What interview types are available?',
    a: 'Behavioral, Technical, HR, System Design, Coding, Frontend, Backend, Full Stack, and topic-specific interviews for JavaScript, React, Node.js, MongoDB, DSA, OOP, OS, DBMS, and Networking.',
  },
  {
    q: 'Can I practice for specific companies?',
    a: 'Yes. Company presets for Google, Microsoft, Amazon, Meta, Atlassian, and Startups adjust the interview style and question approach to match what those companies are known for.',
  },
  {
    q: 'What\'s included in the AI feedback?',
    a: 'Overall score, technical accuracy, communication quality, completeness, confidence, grammar analysis, missing points, an ideal answer, and specific improvement suggestions — after every single answer.',
  },
];

/* ────────────────────────────────────────────────────────────────
   ANIMATIONS — subtle, professional
──────────────────────────────────────────────────────────────── */
const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

/* ────────────────────────────────────────────────────────────────
   SECTION LABEL
──────────────────────────────────────────────────────────────── */
const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 mb-3">
    {children}
  </p>
);

/* ────────────────────────────────────────────────────────────────
   MAIN PAGE
──────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden">

      {/* ── Navbar ────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-14 lp-nav">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-full flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="lp-logo-mark">
              <Zap className="w-3.5 h-3.5 text-white" aria-hidden />
            </div>
            <span className="font-semibold text-sm text-slate-900">InterviewAI</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-7">
            <a href="#features"     className="lp-nav-link">Features</a>
            <a href="#pricing"      className="lp-nav-link">Pricing</a>
            <a href="#testimonials" className="lp-nav-link">Reviews</a>
            <a href="#faq"          className="lp-nav-link">FAQ</a>
          </div>

          {/* Auth */}
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center h-8 px-3 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Sign in
            </Link>
            <Link to="/signup" className="lp-btn-nav">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="pt-32 pb-20 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto text-center">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-7"
          >
            <span className="lp-badge">
              Powered by Google Gemini
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="text-4xl sm:text-5xl lg:text-[56px] font-bold text-slate-900 tracking-tight leading-[1.1] mb-5 text-balance"
          >
            Interview preparation
            <br className="hidden sm:block" />
            that actually works.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="text-lg text-slate-500 max-w-xl mx-auto leading-relaxed mb-9"
          >
            Practice with an AI interviewer that adapts to your resume,
            asks real follow-up questions, and gives you structured feedback
            after every answer.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <button onClick={() => navigate('/signup')} className="lp-btn-primary">
              Start for free
              <ArrowRight className="w-4 h-4" aria-hidden />
            </button>
            <button onClick={() => navigate('/login')} className="lp-btn-secondary">
              <Play className="w-4 h-4 text-slate-400" aria-hidden />
              Watch demo
            </button>
          </motion.div>

          {/* Trust signals */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="flex flex-wrap items-center justify-center gap-5 mt-7"
          >
            {[
              'No credit card required',
              '5 free interviews',
              'Setup in 2 minutes',
            ].map((item) => (
              <span key={item} className="flex items-center gap-1.5 text-sm text-slate-500">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" aria-hidden />
                {item}
              </span>
            ))}
          </motion.div>
        </div>

        {/* ── Product screenshot mockup ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-3xl mx-auto mt-16"
        >
          <div className="lp-mockup">
            {/* Browser chrome */}
            <div className="lp-mockup-chrome flex items-center gap-2.5 px-4 py-3">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
              </div>
              <div className="flex-1 h-6 bg-white rounded border border-gray-200 flex items-center px-3 mx-2">
                <span className="text-xs text-gray-400 select-none">app.interviewai.com/interview/room</span>
              </div>
              <div className="w-4 h-4 rounded bg-gray-200 flex-shrink-0" />
            </div>

            {/* Interview room — light themed */}
            <div className="lp-mockup-body p-6 md:p-8">
              {/* Header row */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-medium text-slate-600">Live Interview — React · Technical · Medium</span>
                </div>
                <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">02:34</span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1 bg-gray-100 rounded-full mb-6">
                <div className="h-full w-1/4 bg-blue-600 rounded-full" />
              </div>

              {/* AI question */}
              <div className="flex items-start gap-3 mb-5">
                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Brain className="w-3.5 h-3.5 text-white" aria-hidden />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-blue-600">AI Interviewer</span>
                    <span className="text-xs text-slate-400">Question 2 of 8</span>
                  </div>
                  <div className="lp-mockup-bubble px-4 py-3 text-sm">
                    You mentioned working with React at your previous internship. Can you walk me through how you managed state in a large-scale component tree, and what trade-offs you considered between Context API and Zustand?
                  </div>
                </div>
              </div>

              {/* Answer area */}
              <div className="pl-10">
                <div className="lp-mockup-user-input h-20 flex items-center justify-center text-sm italic">
                  Type your answer here…
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-slate-400">Hint available · Skip allowed</span>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 rounded-md border border-gray-200 bg-white text-xs text-slate-600 hover:bg-slate-50 transition-colors">
                      Skip
                    </button>
                    <button className="px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors">
                      Submit →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Stats strip ───────────────────────────────────────────── */}
      <section className="border-y border-gray-200 bg-slate-50 py-8 px-5 sm:px-8">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Users,    value: '10,000+',  label: 'Engineers trained' },
            { icon: Play,     value: '50,000+',  label: 'Interviews completed' },
            { icon: Star,     value: '4.8 / 5',  label: 'Average rating' },
            { icon: Clock,    value: '< 2 min',  label: 'Time to first interview' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center text-center">
              <Icon className="w-4 h-4 text-slate-400 mb-2" aria-hidden />
              <span className="text-xl font-bold text-slate-900 tabular-nums">{value}</span>
              <span className="text-xs text-slate-500 mt-0.5">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <Label>Features</Label>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-4">
              Everything you need to land the job
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              A focused set of high-impact features that make a real difference.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.06 }}
                className="lp-card p-6 group"
              >
                <div className="lp-feature-icon">
                  <f.icon className="w-4.5 h-4.5" aria-hidden />
                </div>
                <h3 className="font-semibold text-slate-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────── */}
      <section id="testimonials" className="py-24 px-5 sm:px-8 lp-section-alt">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <Label>Testimonials</Label>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-4">
              Trusted by engineers worldwide
            </h2>
            <p className="text-slate-500 text-lg">
              See what developers are saying about InterviewAI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.08 }}
                className="lp-testimonial-card p-6 flex flex-col"
              >
                {/* Stars */}
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden />
                  ))}
                </div>

                <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-5">
                  &ldquo;{t.text}&rdquo;
                </p>

                <div className="flex items-center gap-3 pt-5 border-t border-gray-100">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${t.color}`}>
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-5 sm:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <Label>Pricing</Label>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-slate-500 text-lg">Start free. Upgrade when you're ready.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {PRICING.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.08 }}
                className={`relative p-6 ${plan.highlighted ? 'lp-pricing-highlight' : 'lp-pricing-card'}`}
              >
                {plan.highlighted && (
                  <div className="lp-popular-badge">Most popular</div>
                )}

                <div className="mb-5">
                  <h3 className="font-bold text-slate-900 mb-0.5">{plan.name}</h3>
                  <p className="text-xs text-slate-500">{plan.description}</p>
                </div>

                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold text-slate-900 tabular-nums">{plan.price}</span>
                  <span className="text-sm text-slate-500">{plan.period}</span>
                </div>

                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" aria-hidden />
                      <span className="text-slate-700">{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => navigate('/signup')}
                  className={`w-full h-9 rounded-lg text-sm font-semibold transition-colors duration-150 ${
                    plan.highlighted
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-white text-slate-700 border border-gray-200 hover:bg-slate-50'
                  }`}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────── */}
      <section id="faq" className="py-24 px-5 sm:px-8 lp-section-alt">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <Label>FAQ</Label>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Frequently asked questions
            </h2>
          </div>

          <div className="space-y-2">
            {FAQ.map((item, i) => (
              <div key={i} className="lp-faq-item overflow-hidden">
                <button
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                >
                  <span className="font-medium text-sm text-slate-900">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4">
                    <p className="text-sm text-slate-500 leading-relaxed">{item.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-blue-50 border border-blue-100 rounded-2xl px-8 py-16 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mx-auto mb-6 shadow-sm border border-blue-200">
              <Zap className="w-6 h-6 text-blue-600" aria-hidden />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-3">
              Ready to start?
            </h2>
            <p className="text-slate-600 mb-8 leading-relaxed max-w-md mx-auto">
              Join thousands of engineers preparing for their next role with AI.
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm"
            >
              Create free account
              <ArrowRight className="w-4 h-4" aria-hidden />
            </button>
            <p className="mt-4 text-xs font-medium text-slate-500">No credit card required</p>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className="lp-footer py-10 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="lp-logo-mark">
                <Zap className="w-3.5 h-3.5 text-white" aria-hidden />
              </div>
              <span className="font-semibold text-sm text-slate-900">InterviewAI</span>
            </Link>

            <div className="flex flex-wrap gap-6">
              <a href="#features"     className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Features</a>
              <a href="#pricing"      className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Pricing</a>
              <a href="#testimonials" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Reviews</a>
              <a href="#faq"          className="text-sm text-slate-500 hover:text-slate-900 transition-colors">FAQ</a>
              <Link to="/login"       className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Sign in</Link>
            </div>
          </div>

          <div className="h-px bg-gray-200 mb-6" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-slate-500">© 2024 InterviewAI. All rights reserved.</p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
              All systems operational
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
