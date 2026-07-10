import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Zap, Brain, Target, TrendingUp, CheckCircle,
  Star, Play, ChevronDown, MessageSquare, BarChart3, Shield,
  Sparkles, Users, Clock
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────────
   DATA — All content unchanged from original
───────────────────────────────────────────────────────────────── */

const FEATURES = [
  {
    icon: Brain,
    title: 'Conversational AI Interviews',
    description:
      'Experience realistic interviews where the AI asks one question at a time, generates context-aware follow-ups based on your answers, and remembers previous responses.',
  },
  {
    icon: Target,
    title: 'Personalized to Your Resume',
    description:
      'Questions are generated from your actual resume, skills, and the job description — never generic. Every interview feels tailored to you.',
  },
  {
    icon: MessageSquare,
    title: 'Intelligent AI Feedback',
    description:
      'Get instant structured feedback on every answer: scores for technical accuracy, communication, completeness, grammar, and more.',
  },
  {
    icon: TrendingUp,
    title: 'Progress Tracking',
    description:
      'Track improvement across sessions. The AI references your previous interview performance to provide personalized recommendations.',
  },
  {
    icon: BarChart3,
    title: 'Detailed Reports',
    description:
      'Receive comprehensive interview reports with topic scores, weak areas, strong areas, and a personalized AI learning path.',
  },
  {
    icon: Shield,
    title: 'Company Presets',
    description:
      'Practice in the style of Google, Microsoft, Amazon, Meta, Atlassian, or Startup interviews — adapting the difficulty and question style accordingly.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'SWE at Google',
    initials: 'PS',
    text: "This is the most realistic AI interview practice I've tried. The follow-up questions feel exactly like what real interviewers ask.",
    rating: 5,
  },
  {
    name: 'Alex Chen',
    role: 'Frontend Engineer at Meta',
    initials: 'AC',
    text: 'The personalized feedback after each answer helped me identify exactly where I was weak. My interview scores improved dramatically in 2 weeks.',
    rating: 5,
  },
  {
    name: 'Marcus Williams',
    role: 'Full Stack Dev at Startup',
    initials: 'MW',
    text: "The resume-based question generation is incredible. Questions about my actual projects made practice feel so much more relevant.",
    rating: 5,
  },
];

const PRICING = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for getting started',
    features: ['5 interviews/month', 'Basic AI feedback', 'Resume analysis', 'Interview history'],
    cta: 'Get Started Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    description: 'For serious job seekers',
    features: [
      'Unlimited interviews',
      'Advanced AI feedback',
      'Company presets',
      'Priority AI model',
      'PDF reports',
      'Analytics dashboard',
    ],
    cta: 'Start Pro Trial',
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$49',
    period: '/month',
    description: 'For teams and bootcamps',
    features: [
      'Everything in Pro',
      'Up to 5 users',
      'Admin panel',
      'Team analytics',
      'Priority support',
      'Custom company presets',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
];

const FAQ_ITEMS = [
  {
    q: 'How does the conversational AI interview work?',
    a: "Our AI acts as a real interviewer, asking one question at a time. After you answer, it analyzes your response and either asks a follow-up question to dive deeper or moves to the next topic. The entire conversation is context-aware — the AI remembers everything you've said in the session.",
  },
  {
    q: 'How are questions personalized to my resume?',
    a: "When you upload your resume and paste a job description, our AI extracts your skills, projects, experience, and the job requirements. Questions are then generated specifically around your background — for example, asking about technologies you've used or projects you've built.",
  },
  {
    q: 'What interview types are available?',
    a: 'We support Behavioral, Technical, HR, System Design, Coding, Frontend, Backend, Full Stack, and topic-specific interviews for JavaScript, React, Node.js, MongoDB, DSA, OOP, OS, DBMS, and Networking.',
  },
  {
    q: 'Can I practice for specific companies?',
    a: "Yes! Our company presets (Google, Microsoft, Amazon, Meta, Atlassian, Startup) adjust the interview style and question approach to match what those companies are known for — without copying proprietary questions.",
  },
  {
    q: 'What do I get in the AI feedback?',
    a: 'After every answer you receive: an overall score, technical accuracy score, communication quality, completeness, confidence, grammar analysis, missing points, an ideal answer, and specific improvement suggestions.',
  },
];

const STATS = [
  { icon: Users, value: '10,000+', label: 'Engineers trained' },
  { icon: Play, value: '50,000+', label: 'Interviews conducted' },
  { icon: TrendingUp, value: '4.8/5', label: 'Average rating' },
  { icon: Clock, value: '2 min', label: 'Setup time' },
];

/* ─────────────────────────────────────────────────────────────────
   ANIMATION VARIANTS
───────────────────────────────────────────────────────────────── */

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
};

const staggerChildren = {
  animate: { transition: { staggerChildren: 0.08 } },
};

/* ─────────────────────────────────────────────────────────────────
   SHARED SECTION HEADER
───────────────────────────────────────────────────────────────── */

const SectionHeader = ({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: string;
}) => (
  <div className="text-center mb-14">
    {eyebrow && (
      <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">
        {eyebrow}
      </p>
    )}
    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-4">
      {title}
    </h2>
    {subtitle && (
      <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
        {subtitle}
      </p>
    )}
  </div>
);

/* ─────────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {/* ── Navbar ────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-14 lp-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="lp-logo-mark">
              <Zap className="w-4 h-4 text-white" aria-hidden />
            </div>
            <span className="font-bold text-base text-foreground tracking-tight">
              InterviewAI
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-7">
            <a href="#features"     className="lp-nav-link">Features</a>
            <a href="#pricing"      className="lp-nav-link">Pricing</a>
            <a href="#testimonials" className="lp-nav-link">Reviews</a>
            <a href="#faq"          className="lp-nav-link">FAQ</a>
          </div>

          {/* Auth buttons */}
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center h-8 px-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Log in
            </Link>
            <Link to="/signup" className="lp-btn-nav">
              Get Started
              <ArrowRight className="w-3.5 h-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="pt-28 pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          {/* Eyebrow badge */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="inline-flex items-center gap-1.5 mb-7"
          >
            <span className="lp-badge">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" aria-hidden />
              Powered by Google Gemini AI
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-5 text-balance leading-tight"
          >
            Ace your next interview
            <br className="hidden sm:block" />
            with AI-powered practice
          </motion.h1>

          {/* Sub-heading */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto mb-9 leading-relaxed"
          >
            Practice with a conversational AI interviewer that adapts to your
            resume, asks follow-up questions, and provides detailed feedback —
            just like a real interview.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <button
              onClick={() => navigate('/signup')}
              className="lp-btn-primary"
              aria-label="Create free account"
            >
              Start Free Today
              <ArrowRight className="w-4 h-4" aria-hidden />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="lp-btn-secondary"
              aria-label="Log in to existing account"
            >
              <Play className="w-4 h-4" aria-hidden />
              See How It Works
            </button>
          </motion.div>

          {/* Trust signals */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-5 mt-8"
          >
            {[
              'No credit card required',
              '5 free interviews',
              'Setup in 2 minutes',
            ].map((item) => (
              <span
                key={item}
                className="flex items-center gap-1.5 text-sm text-muted-foreground"
              >
                <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" aria-hidden />
                {item}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Product mockup */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="max-w-3xl mx-auto mt-16"
          aria-label="Product preview"
        >
          <div className="lp-mockup">
            {/* Browser chrome */}
            <div className="lp-mockup-chrome flex items-center gap-2 px-4 py-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                <div className="w-3 h-3 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                <div className="w-3 h-3 rounded-full bg-zinc-300 dark:bg-zinc-600" />
              </div>
              <div className="flex-1 mx-4 h-6 bg-background rounded-md border border-border flex items-center px-3">
                <span className="text-xs text-muted-foreground">app.interviewai.com/interview</span>
              </div>
            </div>

            {/* Interview room preview */}
            <div className="lp-mockup-body p-6 md:p-8">
              {/* AI Question */}
              <div className="flex items-start gap-3 mb-5">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Brain className="w-4 h-4 text-white" aria-hidden />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      AI Interviewer
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Technical · React · Medium
                    </span>
                  </div>
                  <div className="lp-mockup-bubble px-4 py-3 text-sm leading-relaxed text-foreground">
                    You mentioned you've worked with React at your previous internship.
                    Can you walk me through how you managed state in a large-scale
                    component tree, and what trade-offs you considered between
                    Context API, Redux, and Zustand?
                  </div>
                </div>
              </div>

              {/* User answer area */}
              <div className="pl-11">
                <div className="lp-mockup-textarea h-20 flex items-center justify-center text-sm text-muted-foreground">
                  Your answer goes here…
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-muted-foreground">
                    Question 2 of 8 &middot; 2:34 remaining
                  </span>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 rounded-md border border-border text-xs text-muted-foreground hover:bg-muted transition-colors">
                      Skip
                    </button>
                    <button className="px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors">
                      Submit Answer →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Stats row ─────────────────────────────────────────────── */}
      <section className="border-y border-border bg-muted/30 py-10 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={staggerChildren}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {STATS.map(({ icon: Icon, value, label }) => (
              <motion.div
                key={label}
                variants={fadeUp}
                className="flex flex-col items-center text-center gap-1"
              >
                <Icon className="w-5 h-5 text-blue-500 mb-1" aria-hidden />
                <span className="text-2xl font-bold text-foreground tabular-nums">
                  {value}
                </span>
                <span className="text-sm text-muted-foreground">{label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────────────── */}
      <section id="features" className="py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <SectionHeader
              eyebrow="Features"
              title="Everything you need to land the job"
              subtitle="A focused set of high-impact features that make a real difference in your interview preparation."
            />
          </motion.div>

          <motion.div
            variants={staggerChildren}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {FEATURES.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                className="lp-card p-6 group"
              >
                {/* Icon — flat, no gradient */}
                <div className="lp-feature-icon text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                  <feature.icon className="w-5 h-5" aria-hidden />
                </div>
                <h3 className="font-semibold text-base text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────── */}
      <section
        id="testimonials"
        className="py-24 px-4 sm:px-6 lp-section-alt"
      >
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <SectionHeader
              eyebrow="Testimonials"
              title="Loved by engineers worldwide"
              subtitle="See what developers are saying about InterviewAI."
            />
          </motion.div>

          <motion.div
            variants={staggerChildren}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {TESTIMONIALS.map((t) => (
              <motion.div
                key={t.name}
                variants={fadeUp}
                className="lp-testimonial-card p-6 flex flex-col"
              >
                {/* Stars */}
                <div className="flex gap-0.5 mb-4" aria-label={`${t.rating} stars`}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                      aria-hidden
                    />
                  ))}
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                  &ldquo;{t.text}&rdquo;
                </p>

                {/* Author */}
                <div className="flex items-center gap-3 pt-5 border-t border-border">
                  <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-950 border border-blue-100 dark:border-blue-900 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      {t.initials}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────── */}
      <section id="pricing" className="py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <SectionHeader
              eyebrow="Pricing"
              title="Simple, transparent pricing"
              subtitle="Start for free. Upgrade when you're ready."
            />
          </motion.div>

          <motion.div
            variants={staggerChildren}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start"
          >
            {PRICING.map((plan) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                className={`relative rounded-xl p-6 border ${
                  plan.highlighted
                    ? 'lp-pricing-highlight'
                    : 'bg-card border-border'
                }`}
              >
                {/* Popular badge */}
                {plan.highlighted && (
                  <div className="lp-popular-badge">Most Popular</div>
                )}

                {/* Plan name + desc */}
                <div className="mb-5">
                  <h3 className="font-bold text-base text-foreground mb-0.5">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">{plan.description}</p>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold text-foreground">
                    {plan.price}
                  </span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>

                {/* Features list */}
                <ul className="space-y-2.5 mb-7">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle
                        className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5"
                        aria-hidden
                      />
                      <span className="text-foreground">{f}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  onClick={() => navigate('/signup')}
                  className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors duration-150 ${
                    plan.highlighted
                      ? 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-600'
                      : 'bg-transparent border border-border text-foreground hover:bg-muted'
                  }`}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────── */}
      <section id="faq" className="py-24 px-4 sm:px-6 lp-section-alt">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <SectionHeader
              eyebrow="FAQ"
              title="Frequently asked questions"
            />
          </motion.div>

          <motion.div
            variants={staggerChildren}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="space-y-3"
          >
            {FAQ_ITEMS.map((item, i) => (
              <motion.details
                key={i}
                variants={fadeUp}
                className="lp-faq-item group"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer px-5 py-4 font-medium text-sm text-foreground list-none">
                  {item.q}
                  <ChevronDown
                    className="w-4 h-4 text-muted-foreground group-open:rotate-180 transition-transform duration-200 flex-shrink-0"
                    aria-hidden
                  />
                </summary>
                <p className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">
                  {item.a}
                </p>
              </motion.details>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────── */}
      <section className="py-24 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl mx-auto"
        >
          {/* Dark CTA box */}
          <div className="lp-cta-box text-center px-8 py-16">
            {/* Icon */}
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mx-auto mb-6">
              <Zap className="w-6 h-6 text-white" aria-hidden />
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-white tracking-tight">
              Ready to start practicing?
            </h2>
            <p className="text-white/70 text-base mb-8 leading-relaxed">
              Join thousands of engineers using AI to prepare for their dream job.
            </p>

            <button
              onClick={() => navigate('/signup')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-white text-zinc-900 font-semibold text-sm hover:bg-zinc-100 transition-colors duration-150"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" aria-hidden />
            </button>

            <p className="mt-4 text-sm text-white/50">
              No credit card required
            </p>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className="lp-footer py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Top row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div className="lp-logo-mark flex-shrink-0">
                <Zap className="w-4 h-4 text-white" aria-hidden />
              </div>
              <span className="font-bold text-foreground">InterviewAI</span>
            </div>

            {/* Footer nav */}
            <nav className="flex flex-wrap gap-6" aria-label="Footer navigation">
              <a href="#features"     className="lp-nav-link text-xs">Features</a>
              <a href="#pricing"      className="lp-nav-link text-xs">Pricing</a>
              <a href="#testimonials" className="lp-nav-link text-xs">Reviews</a>
              <a href="#faq"          className="lp-nav-link text-xs">FAQ</a>
            </nav>
          </div>

          {/* Divider */}
          <div className="h-px bg-border mb-6" />

          {/* Bottom row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <p>© 2024 InterviewAI. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500" />
              All systems operational
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
