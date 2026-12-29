import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldCheck, Zap, Clock } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-navy-950 text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
                <Activity className="w-4 h-4 text-navy-950" />
              </div>
              <span className="text-lg font-extrabold text-white">
                Queue<span className="text-teal-400">Less</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Smart digital queue management built for modern clinics. Patients wait comfortably from anywhere with real-time token tracking, while care teams orchestrate smooth, predictable patient flow.
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-5 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-teal-400" />
                Socket.IO Real-Time
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-400" />
                Smart ETA Engine
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                Role-Based Security
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Patients
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/clinics" className="hover:text-teal-300 transition-colors">
                  Find Clinics
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-teal-300 transition-colors">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-300 transition-colors">
                  Create Patient Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Clinics
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/login" className="hover:text-teal-300 transition-colors">
                  Admin Sign In
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-teal-300 transition-colors">
                  Queue Console
                </Link>
              </li>
              <li>
                <Link to="/admin/analytics" className="hover:text-teal-300 transition-colors">
                  Analytics &amp; Reports
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-navy-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} QueueLess Health Systems. All rights reserved.</p>
          <p>Smart Digital Queue Management Platform</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
