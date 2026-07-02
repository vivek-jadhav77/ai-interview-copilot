import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';
import { getInitials, extractErrorMessage } from '@/utils/helpers';
import { User, Lock, Camera } from 'lucide-react';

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
    onSuccess: (res) => {
      updateUser(res.data.data.user);
      toast.success('Profile updated!');
    },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: any) => api.put('/users/me/password', data),
    onSuccess: () => { toast.success('Password changed!'); resetPwd(); },
    onError: (e) => toast.error(extractErrorMessage(e)),
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1 text-foreground">Profile Settings</h1>
        <p className="text-muted-foreground text-sm">Manage your account preferences</p>
      </motion.div>

      {/* Avatar */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="app-card p-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-xl bg-primary flex items-center justify-center text-white text-2xl font-bold">
              {user?.avatar
                ? <img src={user.avatar} alt="" className="w-20 h-20 rounded-xl object-cover" />
                : getInitials(user?.name || 'U')
              }
            </div>
            <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity">
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <p className="font-semibold text-lg text-foreground">{user?.name}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <div className="flex gap-2 mt-2">
              <span className="tag capitalize">{user?.role}</span>
              {(user?.streak || 0) > 0 && <span className="tag border-orange-500/20 bg-orange-500/10 text-orange-400">🔥 {user?.streak} day streak</span>}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Profile form */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="app-card p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2 text-foreground">
          <User className="w-4 h-4" /> Personal Information
        </h2>
        <form onSubmit={submitProfile(d => updateProfileMutation.mutate(d))} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">Full Name</label>
            <input {...regProfile('name')} className="app-input mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">Email</label>
            <input {...regProfile('email')} type="email" className="app-input mt-1" />
          </div>
          <button type="submit" disabled={savingProfile || updateProfileMutation.isPending}
            className="btn-primary">
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </motion.div>

      {/* Password form */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="app-card p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2 text-foreground">
          <Lock className="w-4 h-4" /> Change Password
        </h2>
        <form onSubmit={submitPwd(d => changePasswordMutation.mutate(d))} className="space-y-4">
          {(['currentPassword', 'newPassword', 'confirmPassword'] as const).map((field) => (
            <div key={field}>
              <label className="text-sm font-medium capitalize text-foreground">{field.replace(/([A-Z])/g, ' $1').trim()}</label>
              <input type="password" {...regPwd(field)} className="app-input mt-1" />
            </div>
          ))}
          <button type="submit" disabled={savingPwd || changePasswordMutation.isPending}
            className="btn-primary">
            {savingPwd ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </motion.div>

      {/* Stats summary */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="app-card p-6">
        <h2 className="font-semibold mb-4 text-foreground">Account Stats</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-[#161B22] border border-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-primary">{user?.totalInterviews || 0}</p>
            <p className="text-xs text-muted-foreground">Total Interviews</p>
          </div>
          <div className="bg-[#161B22] border border-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-orange-500">{user?.streak || 0} 🔥</p>
            <p className="text-xs text-muted-foreground">Current Streak</p>
          </div>
          {(user?.badges || []).length > 0 && (
            <div className="col-span-2">
              <p className="text-xs font-medium text-muted-foreground mb-2">Badges Earned</p>
              <div className="flex flex-wrap gap-2">
                {user?.badges.map(b => <span key={b} className="tag">{b}</span>)}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
