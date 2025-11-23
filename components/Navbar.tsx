import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import { BarChart3, LogOut, PlusCircle, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { UserRole } from '../types';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm transition-all">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-2.5 text-slate-800 font-bold text-xl group select-none">
            <div className="bg-primary-600 text-white p-1.5 rounded-lg group-hover:bg-primary-700 transition-colors shadow-sm">
              <BarChart3 className="w-5 h-5" />
            </div>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">SurveyMaster</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  to="/"
                  className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/') 
                      ? 'bg-primary-50 text-primary-700' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link
                  to="/create"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm ${
                    isActive('/create')
                      ? 'bg-slate-900 text-white hover:bg-slate-800'
                      : 'bg-primary-600 text-white hover:bg-primary-700 hover:shadow-md'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">New Survey</span>
                  <span className="sm:hidden">New</span>
                </Link>
                
                <div className="h-6 w-px bg-slate-200 mx-2 hidden md:block"></div>
                
                {/* User Profile Section */}
                <div className="flex items-center gap-3">
                  <div className="text-right hidden md:block leading-tight">
                    <div className="flex items-center justify-end gap-1.5">
                      <p className="text-sm font-semibold text-slate-900">{user.username}</p>
                      {user.role === UserRole.ADMIN && (
                        <span className="flex items-center justify-center bg-blue-100 p-0.5 rounded" title="Admin User">
                          <ShieldCheck className="w-3 h-3 text-primary-700" />
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{user.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors rounded-full"
                    title="Logout"
                    aria-label="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3 sm:gap-4">
                <Link to="/login" className="text-slate-600 hover:text-primary-600 font-medium text-sm px-2 py-1">Log in</Link>
                <Link to="/register" className="bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-all shadow-md hover:shadow-lg font-medium text-sm">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};