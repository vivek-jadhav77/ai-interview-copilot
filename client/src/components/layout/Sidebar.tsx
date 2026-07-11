import { NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, FileText, Briefcase, Play, History,
  BarChart3, User, ShieldCheck, Zap, X, ChevronLeft
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn, getInitials } from '@/utils/helpers';

const NAV_ITEMS = [
  { to: '/dashboard',       icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/resume',          icon: FileText,        label: 'Resume'        },
  { to: '/jobs',            icon: Briefcase,       label: 'Jobs'          },
  { to: '/interview/setup', icon: Play,            label: 'New Interview' },
  { to: '/history',         icon: History,         label: 'History'       },
  { to: '/analytics',       icon: BarChart3,       label: 'Analytics'     },
  { to: '/profile',         icon: User,            label: 'Profile'       },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

/* ── Desktop sidebar ──────────────────────────────────────────────── */
function DesktopSidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 232 : 60 }}
      transition={{ duration: 0.22, ease: 'easeInOut' }}
      className="relative hidden lg:flex flex-col bg-white border-r border-gray-200 overflow-hidden z-30 flex-shrink-0"
    >
      {/* Logo + collapse toggle */}
      <div className="flex items-center justify-between h-14 px-3 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 overflow-hidden">
          <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center flex-shrink-0">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <AnimatePresence>
            {isOpen && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.15 }}
                className="font-semibold text-sm text-slate-900 whitespace-nowrap"
              >
                InterviewAI
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {isOpen && (
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto no-scrollbar">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}>
            {({ isActive }) => (
              <div
                className={cn(
                  'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors duration-150 cursor-pointer',
                  isOpen ? '' : 'justify-center',
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )}
                title={!isOpen ? label : undefined}
              >
                <Icon className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-blue-600' : 'text-slate-500')} />
                <AnimatePresence>
                  {isOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="whitespace-nowrap overflow-hidden"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            )}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink to="/admin">
            {({ isActive }) => (
              <div
                className={cn(
                  'flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors duration-150 mt-2 cursor-pointer',
                  isOpen ? '' : 'justify-center',
                  isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )}
                title={!isOpen ? 'Admin' : undefined}
              >
                <ShieldCheck className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-blue-600' : 'text-slate-500')} />
                {isOpen && <span>Admin</span>}
              </div>
            )}
          </NavLink>
        )}
      </nav>

      {/* User footer */}
      <div className="px-2 py-3 border-t border-gray-200 flex-shrink-0">
        <div
          className={cn(
            'flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-slate-100 cursor-pointer transition-colors',
            !isOpen && 'justify-center'
          )}
          onClick={() => navigate('/profile')}
        >
          <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user?.avatar
              ? <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
              : getInitials(user?.name || 'U')
            }
          </div>
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                className="min-w-0"
              >
                <p className="text-xs font-semibold text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}

/* ── Mobile sidebar ───────────────────────────────────────────────── */
function MobileSidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-20 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -240 }}
            animate={{ x: 0 }}
            exit={{ x: -240 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="fixed left-0 top-0 bottom-0 w-60 bg-white border-r border-gray-200 z-30 flex flex-col lg:hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between h-14 px-4 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-blue-600 flex items-center justify-center">
                  <Zap className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-semibold text-sm text-slate-900">InterviewAI</span>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-md hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto no-scrollbar">
              {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to} onClick={onClose}>
                  {({ isActive }) => (
                    <div className={cn(
                      'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer',
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    )}>
                      <Icon className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-blue-600' : 'text-slate-500')} />
                      {label}
                    </div>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* User */}
            {user && (
              <div className="px-3 py-3 border-t border-gray-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {getInitials(user.name || 'U')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Export ───────────────────────────────────────────────────────── */
export const Sidebar = ({ isOpen, onClose }: SidebarProps) => (
  <>
    <DesktopSidebar isOpen={isOpen} onClose={onClose} />
    <MobileSidebar isOpen={isOpen} onClose={onClose} />
  </>
);
