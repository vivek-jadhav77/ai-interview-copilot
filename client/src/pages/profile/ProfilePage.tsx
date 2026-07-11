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
    <div className="max-w-2xl mx-auto space-y-5">

      {/* Page header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">Profile Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your account information and preferences.</p>
      </div>

      {/* ── Avatar + identity card ─────────────────────────────────── */}
      <div className="app-card p-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-xl bg-blue-600 flex items-center justify-center text-white text-xl font-bold">
              {user?.avatar
                ? <img src={user.avatar} alt="" className="w-16 h-16 rounded-xl object-cover" />
                : getInitials(user?.name || 'U')
              }
            </div>
            <button
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors shadow-sm"
              aria-label="Change avatar"
            >
              <Camera className="w-3 h-3" />
            </button>
          </div>

          <div>
            <p className="font-semibold text-slate-900">{user?.name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-gray-200 capitalize">
                <Shield className="w-3 h-3" />
                {user?.role}
              </span>
              {(user?.streak || 0) > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                  <Flame className="w-3 h-3" />
                  {user?.streak} day streak
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Personal info ──────────────────────────────────────────── */}
      <div className="app-card p-6">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">Personal Information</h2>
        </div>
        <form onSubmit={submitProfile((d) => updateProfileMutation.mutate(d))} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Full Name</label>
            <input {...regProfile('name')} className="app-input" placeholder="Your full name" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Email Address</label>
            <input {...regProfile('email')} type="email" className="app-input" placeholder="you@example.com" />
          </div>
          <button
            type="submit"
            disabled={savingProfile || updateProfileMutation.isPending}
            className="btn-primary btn-sm"
          >
            {savingProfile || updateProfileMutation.isPending ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* ── Change password ────────────────────────────────────────── */}
      <div className="app-card p-6">
        <div className="flex items-center gap-2 mb-5">
          <Lock className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-900">Change Password</h2>
        </div>
        <form onSubmit={submitPwd((d) => changePasswordMutation.mutate(d))} className="space-y-4">
          {(['currentPassword', 'newPassword', 'confirmPassword'] as const).map((field) => (
            <div key={field} className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 capitalize">
                {field.replace(/([A-Z])/g, ' $1').trim()}
              </label>
              <input type="password" {...regPwd(field)} className="app-input" placeholder="••••••••" />
            </div>
          ))}
          <button
            type="submit"
            disabled={savingPwd || changePasswordMutation.isPending}
            className="btn-secondary btn-sm"
          >
            {savingPwd || changePasswordMutation.isPending ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* ── Account stats ──────────────────────────────────────────── */}
      <div className="app-card p-6">
        <h2 className="text-sm font-semibold text-slate-900 mb-4">Account Overview</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-blue-600 tabular-nums">{user?.totalInterviews || 0}</p>
            <p className="text-xs text-slate-500 mt-1">Total Interviews</p>
          </div>
          <div className="bg-slate-50 border border-gray-200 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-amber-600 tabular-nums">{user?.streak || 0}</p>
            <p className="text-xs text-slate-500 mt-1">Day Streak 🔥</p>
          </div>
        </div>

        {(user?.badges || []).length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium text-slate-500 mb-2">Badges Earned</p>
            <div className="flex flex-wrap gap-2">
              {user?.badges.map((b) => (
                <span key={b} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-gray-200">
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
