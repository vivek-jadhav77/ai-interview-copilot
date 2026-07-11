import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { getInitials, extractErrorMessage } from '@/utils/helpers';
import { User, Lock, Camera, Shield, Flame } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const qc = useQueryClient();

  const { register: regProfile, handleSubmit: submitProfile, formState: { isSubmitting: savingProfile } } = useForm({
    defaultValues: { name: user?.name || '', email: user?.email || '' },
  });

  const { register: regPwd, handleSubmit: submitPwd, reset: resetPwd, formState: { isSubmitting: savingPwd } } = useForm<{
    currentPassword: string; newPassword: string; confirmPassword: string;
  }>();

  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => api.put('/users/me', data),
    onSuccess: (res) => { updateUser(res.data.data.user); toast.success('Profile updated!'); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: any) => api.put('/users/me/password', data),
    onSuccess: () => { toast.success('Password changed!'); resetPwd(); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">

      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profile Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account information and preferences.</p>
      </div>

      {/* ── Avatar + identity card ─────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative flex-shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-gray-200 flex items-center justify-center text-slate-600 text-2xl font-bold shadow-sm">
            {user?.avatar
              ? <img src={user.avatar} alt="" className="w-20 h-20 rounded-2xl object-cover" />
              : getInitials(user?.name || 'U')
            }
          </div>
          <button
            className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white border border-gray-200 text-slate-600 flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm"
            aria-label="Change avatar"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        <div className="text-center sm:text-left flex-1">
          <p className="text-xl font-bold text-slate-900">{user?.name}</p>
          <p className="text-sm text-slate-500 mt-0.5">{user?.email}</p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-gray-200 capitalize tracking-wide">
              <Shield className="w-3.5 h-3.5" />
              {user?.role}
            </span>
            {(user?.streak || 0) > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 tracking-wide">
                <Flame className="w-3.5 h-3.5" />
                {user?.streak} day streak
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ── Personal info ──────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <User className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">Personal Information</h2>
          </div>
          <form onSubmit={submitProfile((d) => updateProfileMutation.mutate(d))} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Full Name</label>
              <input {...regProfile('name')} className="w-full flex h-10 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors" placeholder="Your full name" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Email Address</label>
              <input {...regProfile('email')} type="email" className="w-full flex h-10 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors" placeholder="you@example.com" />
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={savingProfile || updateProfileMutation.isPending}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {savingProfile || updateProfileMutation.isPending ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* ── Change password ────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 rounded-lg bg-slate-100 text-slate-600">
              <Lock className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">Security</h2>
          </div>
          <form onSubmit={submitPwd((d) => changePasswordMutation.mutate(d))} className="space-y-4">
            {(['currentPassword', 'newPassword', 'confirmPassword'] as const).map((field) => (
              <div key={field} className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 capitalize">
                  {field.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                <input type="password" {...regPwd(field)} className="w-full flex h-10 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors" placeholder="••••••••" />
              </div>
            ))}
            <div className="pt-2">
              <button
                type="submit"
                disabled={savingPwd || changePasswordMutation.isPending}
                className="w-full sm:w-auto px-4 py-2 bg-white border border-gray-200 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                {savingPwd || changePasswordMutation.isPending ? 'Updating…' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ── Account stats ──────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Account Activity</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 border border-gray-100 rounded-xl p-5 text-center">
            <p className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">{user?.totalInterviews || 0}</p>
            <p className="text-sm font-medium text-slate-500 mt-1">Total Interviews</p>
          </div>
          <div className="bg-slate-50 border border-gray-100 rounded-xl p-5 text-center">
            <p className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">{user?.streak || 0}</p>
            <p className="text-sm font-medium text-slate-500 mt-1">Day Streak 🔥</p>
          </div>
        </div>

        {(user?.badges || []).length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-sm font-semibold text-slate-900 mb-3">Badges Earned</p>
            <div className="flex flex-wrap gap-2">
              {user?.badges.map((b) => (
                <span key={b} className="inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                  {b}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
