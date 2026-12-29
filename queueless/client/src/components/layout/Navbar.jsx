import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
  Radio,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3.5 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 ${
      isActive
        ? 'bg-teal-50 text-teal-700 font-semibold'
        : 'text-navy-700 hover:text-navy-900 hover:bg-slate-100/80'
    }`;

  return (
    <header className="sticky top-0 z-40 glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-navy-900 to-teal-600 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div className="leading-none">
              <span className="text-lg font-extrabold tracking-tight text-navy-900">
                Queue<span className="text-teal-600">Less</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Smart Clinic Queue
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/clinics" className={navLinkClass}>
              <Building2 className="w-4 h-4" />
              Find Clinics
            </NavLink>
            {isAuthenticated && !isAdmin && (
              <>
                <NavLink to="/bookings" className={navLinkClass}>
                  <CalendarCheck className="w-4 h-4" />
                  My Bookings
                </NavLink>
                <NavLink to="/profile" className={navLinkClass}>
                  <User className="w-4 h-4" />
                  Profile
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4" />
                Admin Console
              </NavLink>
            )}
          </nav>

          {/* Right side actions */}
          <div className="hidden md:flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                connected
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
              title={connected ? 'Real-time updates connected' : 'Reconnecting to live queue stream'}
            >
              <Radio className={`w-3 h-3 ${connected ? 'animate-pulse text-emerald-500' : ''}`} />
              {connected ? 'Live' : 'Offline'}
            </span>

            {isAuthenticated ? (
              <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
                <Link
                  to={isAdmin ? '/admin' : '/profile'}
                  className="flex items-center gap-2.5 px-2 py-1 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="text-left leading-tight">
                    <p className="text-xs font-bold text-navy-900 max-w-[120px] truncate">
                      {user?.name}
                    </p>
                    <p className="text-[10px] font-medium text-teal-700 capitalize">
                      {user?.role === 'admin' ? 'Clinic Admin' : 'Patient'}
                    </p>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-secondary py-2 px-4">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary py-2 px-4">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-xl text-navy-800 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-4 space-y-2 animate-fade-in">
          <NavLink
            to="/clinics"
            onClick={() => setMobileOpen(false)}
            className={navLinkClass}
          >
            <Building2 className="w-4 h-4" />
            Find Clinics
          </NavLink>
          {isAuthenticated && !isAdmin && (
            <>
              <NavLink
                to="/bookings"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <CalendarCheck className="w-4 h-4" />
                My Bookings
              </NavLink>
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <User className="w-4 h-4" />
                Profile
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <LayoutDashboard className="w-4 h-4" />
              Admin Console
            </NavLink>
          )}
          <div className="pt-2 border-t border-slate-100">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-navy-900">{user?.name}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-sm font-semibold text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-50"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary w-full"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
