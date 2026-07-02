import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { authService } from '@/services/auth.service';
import { extractErrorMessage } from '@/utils/helpers';
import toast from 'react-hot-toast';

const schema = z.object({ email: z.string().email() });

export default function ForgotPasswordPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data: any) => {
    try {
      await authService.forgotPassword(data.email);
      toast.success('If that email exists, a reset link has been sent.');
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="app-card p-8">
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-primary flex items-center justify-center shadow-lg shadow-primary/25 border border-white/10">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-2xl tracking-tight gradient-text">InterviewAI</span>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center mb-1 text-foreground">Reset your password</h1>
          <p className="text-sm text-muted-foreground text-center mb-8">Enter your email and we'll send a reset link</p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input type="email" placeholder="you@example.com" {...register('email')}
                  className="app-input pl-10" />
              </div>
              {errors.email && <p className="text-xs text-red-400">{errors.email.message as string}</p>}
            </div>
            <button type="submit" disabled={isSubmitting}
              className="btn-primary w-full justify-center mt-2">
              {isSubmitting ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-6">
            <Link to="/login" className="text-primary hover:text-primary/80 transition-colors font-medium">← Back to login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
