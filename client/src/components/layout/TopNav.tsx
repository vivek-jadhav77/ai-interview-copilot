import { Menu, Sun, Moon, LogOut, User, ChevronDown, Plus, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getInitials } from '@/utils/helpers';

interface TopNavProps {
  onMenuClick: () => void;
}

export const TopNav = ({ onMenuClick }: TopNavProps) => {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    setShowUserMenu(false);
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Simple breadcrumb based on path
  const pathParts = location.pathname.split('/').filter(Boolean);
  const pageName = pathParts.length > 0 
    ? pathParts[0].charAt(0).toUpperCase() + pathParts[0].slice(1)
    : 'Dashboard';

  return (
    <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-4 sm:px-6 flex-shrink-0 z-20 sticky top-0">

      {/* Left — menu toggle & breadcrumb */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-1.5 -ml-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
          aria-label="Toggle navigation"
        >
          <Menu className="w-4 h-4" />
        </button>
        
        <div className="hidden sm:flex items-center gap-2 text-sm">
          <div className="flex items-center gap-2 text-slate-500 font-medium">
            <LayoutDashboard className="w-4 h-4" />
            <span>InterviewAI</span>
          </div>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-medium">{pageName}</span>
        </div>
      </div>

      {/* Right — actions */}
      <div className="flex items-center gap-3">

        <button
          onClick={() => navigate('/interview/setup')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Interview</span>
        </button>

        <div className="w-px h-5 bg-gray-200 hidden sm:block mx-1" />

        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
          aria-label={`Switch to ${resolvedTheme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${resolvedTheme === 'light' ? 'dark' : 'light'} mode`}
        >
          {resolvedTheme === 'light'
            ? <Moon className="w-4 h-4" />
            : <Sun className="w-4 h-4" />
          }
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowUserMenu((prev) => !prev)}
            className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-md hover:bg-slate-100 transition-colors"
            aria-expanded={showUserMenu}
            aria-haspopup="true"
          >
            <div className="w-7 h-7 rounded-full bg-slate-100 border border-gray-200 flex items-center justify-center text-slate-600 text-xs font-semibold flex-shrink-0 shadow-sm">
              {user?.avatar
                ? <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
                : getInitials(user?.name || 'U')
              }
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-56 bg-white border border-gray-200 rounded-xl shadow-lg shadow-black/5 z-50 py-1 overflow-hidden transform origin-top-right transition-all">
              {/* User info */}
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
              </div>
              <div className="p-1">
                <button
                  onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                  className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2.5"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  Profile settings
                </button>
              </div>
              <div className="h-px bg-gray-100" />
              <div className="p-1">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2.5"
                >
                  <LogOut className="w-4 h-4 text-red-500" />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
