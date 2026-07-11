import { NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, FileText, Briefcase, Play, History,
  BarChart3, User, ShieldCheck, Zap, X, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { cn, getInitials } from '@/utils/helpers';

const NAV_ITEMS = [
  { to: '/dashboard',       icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/resume',          icon: FileText,        label: 'Resume'        },
  { to: '/jobs',            icon: Briefcase,       label: 'Jobs'          },
  { to: '/interview/setup', icon: Play,            label: 'Practice'      },
  { to: '/history',         icon: History,         label: 'History'       },
  { to: '/analytics',       icon: BarChart3,       label: 'Analytics'     },
  { to: '/profile',         icon: User,            label: 'Settings'      },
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
      animate={{ width: isOpen ? 220 : 64 }}
      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
      className="relative hidden lg:flex flex-col bg-white border-r border-gray-200 z-30 flex-shrink-0"
    >
      {/* Logo area */}
      <div className="flex items-center justify-between h-14 px-4 flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0 overflow-hidden cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-sm">
            <Zap className="w-3.5 h-3.5 text-white fill-white" />
          </div>
          <AnimatePresence>
            {isOpen && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.15 }}
                className="font-bold text-sm text-slate-900 tracking-tight whitespace-nowrap"
              >
                InterviewAI
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="my-2 h-px bg-gray-100 mx-4 flex-shrink-0" />

      {/* Nav items */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto no-scrollbar">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}>
            {({ isActive }) => (
              <div
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 cursor-pointer group',
                  isOpen ? '' : 'justify-center',
                  isActive
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 font-medium hover:bg-slate-50 hover:text-slate-900'
                )}
                title={!isOpen ? label : undefined}
              >
                <Icon className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600')} />
                <AnimatePresence>
                  {isOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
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
          <>
            <div className="my-4 h-px bg-gray-100 mx-1 flex-shrink-0" />
            <NavLink to="/admin">
              {({ isActive }) => (
                <div
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 cursor-pointer group',
                    isOpen ? '' : 'justify-center',
                    isActive ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-500 font-medium hover:bg-slate-50 hover:text-slate-900'
                  )}
                  title={!isOpen ? 'Admin Area' : undefined}
                >
                  <ShieldCheck className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600')} />
                  {isOpen && <span className="whitespace-nowrap">Admin Area</span>}
                </div>
              )}
            </NavLink>
          </>
        )}
      </nav>

      {/* Footer collapse toggle */}
      <div className="p-3 border-t border-gray-100">
        <button
          onClick={onClose}
          className={cn(
            "w-full flex items-center p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors",
            isOpen ? "justify-between" : "justify-center"
          )}
        >
          {isOpen ? (
            <>
              <span className="text-xs font-medium pl-1">Collapse</span>
              <ChevronLeft className="w-4 h-4" />
            </>
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </div>
    </motion.aside>
  );
}

/* ── Mobile sidebar ───────────────────────────────────────────────── */
function MobileSidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="fixed left-0 top-0 bottom-0 w-[260px] bg-white z-50 flex flex-col lg:hidden shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between h-16 px-5 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
                  <Zap className="w-3.5 h-3.5 text-white fill-white" />
                </div>
                <span className="font-bold text-sm text-slate-900 tracking-tight">InterviewAI</span>
              </div>
              <button onClick={onClose} className="p-2 -mr-2 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
              {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to} onClick={onClose}>
                  {({ isActive }) => (
                    <div className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer group',
                      isActive
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-500 font-medium hover:bg-slate-50 hover:text-slate-900'
                    )}>
                      <Icon className={cn('w-4 h-4 flex-shrink-0', isActive ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600')} />
                      {label}
                    </div>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Mobile User Profile */}
            {user && (
              <div 
                className="p-4 border-t border-gray-100 cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => { onClose(); navigate('/profile'); }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 border border-gray-200 flex items-center justify-center text-slate-600 text-xs font-semibold flex-shrink-0">
                    {user.avatar
                      ? <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                      : getInitials(user.name || 'U')
                    }
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{user.email}</p>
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

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => (
  <>
    <DesktopSidebar isOpen={isOpen} onClose={onClose} />
    <MobileSidebar isOpen={isOpen} onClose={onClose} />
  </>
);
