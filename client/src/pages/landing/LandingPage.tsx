import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Zap, Brain, Target, TrendingUp, CheckCircle,
  Star, Play, ChevronDown, MessageSquare, BarChart3, Shield
} from 'lucide-react';

const FEATURES = [
  {
    icon: Brain,
    title: 'Conversational AI Interviews',
    description: 'Experience realistic interviews where the AI asks one question at a time, generates context-aware follow-ups based on your answers, and remembers previous responses.',
    color: 'from-violet-500 to-purple-600',
  },
  {
    icon: Target,
    title: 'Personalized to Your Resume',
    description: 'Questions are generated from your actual resume, skills, and the job description — never generic. Every interview feels tailored to you.',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    icon: MessageSquare,
    title: 'Intelligent AI Feedback',
    description: 'Get instant structured feedback on every answer: scores for technical accuracy, communication, completeness, grammar, and more.',
    color: 'from-emerald-500 to-green-600',
  },
  {
    icon: TrendingUp,
    title: 'Progress Tracking',
    description: 'Track improvement across sessions. The AI references your previous interview performance to provide personalized recommendations.',
    color: 'from-orange-500 to-amber-600',
  },
  {
    icon: BarChart3,
    title: 'Detailed Reports',
    description: 'Receive comprehensive interview reports with topic scores, weak areas, strong areas, and a personalized AI learning path.',
    color: 'from-pink-500 to-rose-600',
  },
  {
    icon: Shield,
    title: 'Company Presets',
    description: 'Practice in the style of Google, Microsoft, Amazon, Meta, Atlassian, or Startup interviews — adapting the difficulty and question style accordingly.',
    color: 'from-indigo-500 to-brand-600',
  },
];

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'SWE at Google',
    avatar: '👩🏾‍💻',
    text: 'This is the most realistic AI interview practice I\'ve tried. The follow-up questions feel exactly like what real interviewers ask.',
    rating: 5,
  },
  {
    name: 'Alex Chen',
    role: 'Frontend Engineer at Meta',
    avatar: '👨🏻‍💼',
    text: 'The personalized feedback after each answer helped me identify exactly where I was weak. My interview scores improved dramatically in 2 weeks.',
    rating: 5,
  },
  {
    name: 'Marcus Williams',
    role: 'Full Stack Dev at Startup',
    avatar: '👨🏿‍🔧',
    text: 'The resume-based question generation is incredible. Questions about my actual projects made practice feel so much more relevant.',
    rating: 5,
  },
];

const PRICING = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: ['5 interviews/month', 'Basic AI feedback', 'Resume analysis', 'Interview history'],
    cta: 'Get Started Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    features: ['Unlimited interviews', 'Advanced AI feedback', 'Company presets', 'Priority AI model', 'PDF reports', 'Analytics dashboard'],
    cta: 'Start Pro Trial',
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$49',
    period: '/month',
    features: ['Everything in Pro', 'Up to 5 users', 'Admin panel', 'Team analytics', 'Priority support', 'Custom company presets'],
    cta: 'Contact Sales',
    highlighted: false,
  },
];

const FAQ_ITEMS = [
  {
    q: 'How does the conversational AI interview work?',
    a: 'Our AI acts as a real interviewer, asking one question at a time. After you answer, it analyzes your response and either asks a follow-up question to dive deeper or moves to the next topic. The entire conversation is context-aware — the AI remembers everything you\'ve said in the session.',
  },
  {
    q: 'How are questions personalized to my resume?',
    a: 'When you upload your resume and paste a job description, our AI extracts your skills, projects, experience, and the job requirements. Questions are then generated specifically around your background — for example, asking about technologies you\'ve used or projects you\'ve built.',
  },
  {
    q: 'What interview types are available?',
    a: 'We support Behavioral, Technical, HR, System Design, Coding, Frontend, Backend, Full Stack, and topic-specific interviews for JavaScript, React, Node.js, MongoDB, DSA, OOP, OS, DBMS, and Networking.',
  },
  {
    q: 'Can I practice for specific companies?',
    a: 'Yes! Our company presets (Google, Microsoft, Amazon, Meta, Atlassian, Startup) adjust the interview style and question approach to match what those companies are known for — without copying proprietary questions.',
  },
  {
    q: 'What do I get in the AI feedback?',
    a: 'After every answer you receive: an overall score, technical accuracy score, communication quality, completeness, confidence, grammar analysis, missing points, an ideal answer, and specific improvement suggestions.',
  },
];

const fadeIn = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-background/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">InterviewAI</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Reviews</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Log in</Link>
            <Link to="/signup" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-4 sm:px-6 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/3 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-sm text-primary font-medium mb-8"
          >
            <Zap className="w-3.5 h-3.5" />
            Powered by Google Gemini AI
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 text-balance"
          >
            Ace Your Next Interview with{' '}
            <span className="gradient-text">AI-Powered</span> Practice
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-balance leading-relaxed"
          >
            Practice with a conversational AI interviewer that adapts to your resume, 
            asks follow-up questions, and provides detailed feedback — just like a real interview.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button
              onClick={() => navigate('/signup')}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all"
            >
              Start Free Today
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-foreground font-semibold transition-all"
            >
              <Play className="w-4 h-4" />
              See How It Works
            </button>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-6 mt-12 text-sm text-muted-foreground"
          >
            {['✅ No credit card required', '✅ 5 free interviews', '✅ Setup in 2 minutes'].map((item) => (
              <span key={item}>{item}</span>
            ))}
          </motion.div>
        </div>

        {/* Hero mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-4xl mx-auto mt-20"
        >
          <div className="app-card border border-white/10 shadow-card-hover overflow-hidden">
            {/* Window chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-[#0B1120]/50">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
              <div className="flex-1 mx-4 h-6 bg-white/5 rounded-md" />
            </div>
            {/* Interview room preview */}
            <div className="p-6 md:p-8 bg-[#0B1120]">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">AI Interviewer</span>
                    <span className="text-xs text-muted-foreground">Technical · React · Medium</span>
                  </div>
                  <div className="glass rounded-xl px-4 py-3 text-sm leading-relaxed">
                    You mentioned you've worked with React at your previous internship. Can you walk me through how you managed state in a large-scale component tree, and what trade-offs you considered between Context API, Redux, and Zustand?
                  </div>
                </div>
              </div>
              <div className="pl-14">
                <div className="answer-editor h-24 flex items-center justify-center text-muted-foreground/60 text-sm">
                  Your answer goes here...
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-muted-foreground">Question 2 of 8 · 2:34 remaining</span>
                  <div className="flex gap-2">
                    <button className="px-4 py-1.5 rounded-lg border border-white/10 text-xs hover:bg-white/5 transition-colors">Skip</button>
                    <button className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity">Submit Answer →</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeIn} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Everything you need to{' '}
              <span className="gradient-text">land the job</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              A focused set of high-impact features that make a real difference in your interview preparation.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="app-card p-6 border border-white/5 hover:border-primary/30 transition-all duration-300 group"
              >
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform duration-300`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-4 sm:px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeIn} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Loved by engineers worldwide</h2>
            <p className="text-muted-foreground text-lg">See what developers are saying about InterviewAI</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="app-card p-6 border border-white/5"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0B1120] border border-white/10 flex items-center justify-center text-2xl">{t.avatar}</div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeIn} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-muted-foreground text-lg">Start for free. Upgrade when you're ready.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRICING.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`app-card p-6 border relative ${plan.highlighted
                  ? 'border-primary/50 bg-primary/5'
                  : 'border-white/5'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                    Most Popular
                  </div>
                )}
                <h3 className="font-bold text-lg mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground text-sm">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => navigate('/signup')}
                  className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-all ${plan.highlighted
                    ? 'btn-primary justify-center'
                    : 'border border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 px-4 sm:px-6 bg-muted/30">
        <div className="max-w-3xl mx-auto">
          <motion.div {...fadeIn} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          </motion.div>
          <div className="space-y-4">
            {FAQ_ITEMS.map((item, i) => (
              <motion.details
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="app-card px-6 py-4 border border-white/5 group"
              >
                <summary className="flex items-center justify-between cursor-pointer font-medium text-sm list-none">
                  {item.q}
                  <ChevronDown className="w-4 h-4 text-muted-foreground group-open:rotate-180 transition-transform" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </motion.details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center"
        >
          <div className="app-card p-12 border border-white/5 shadow-card">
            <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center mx-auto mb-6">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to start practicing?</h2>
            <p className="text-muted-foreground text-lg mb-8">
              Join thousands of engineers using AI to prepare for their dream job.
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            <span className="font-semibold text-foreground">InterviewAI</span>
            <span>— AI Interview Copilot</span>
          </div>
          <p>© 2024 InterviewAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
