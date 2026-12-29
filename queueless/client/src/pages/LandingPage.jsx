import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Ticket,
  Users,
  Zap,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatWaitTime } from '../utils/formatters';

export const LandingPage = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [featuredClinics, setFeaturedClinics] = useState([]);

  useEffect(() => {
    api
      .getClinics()
      .then((res) => setFeaturedClinics(res.clinics.slice(0, 3)))
      .catch(() => {});
  }, []);

  const primaryClinic = featuredClinics[0];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-navy-950 via-navy-900 to-navy-900 text-white pt-16 pb-24 lg:pt-24 lg:pb-32 overflow-hidden">
        {/* Soft background glows */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -left-24 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-semibold mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Real-Time Smart Queue Management for Modern Clinics
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                Skip the waiting room.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-teal-500">
                  Track your turn live.
                </span>
              </h1>
              <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                QueueLess lets patients reserve digital clinic tokens from anywhere, monitor live queue position and wait times in real time, and arrive right when called — while clinics run effortless, data-driven queues.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/clinics"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-bold text-navy-950 shadow-glow hover:bg-teal-400 transition-all active:scale-[0.98]"
                >
                  Find Clinics &amp; Book Token
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {isAuthenticated ? (
                  <Link
                    to={isAdmin ? '/admin' : '/bookings'}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition-all"
                  >
                    {isAdmin ? 'Open Admin Console' : 'View My Bookings'}
                  </Link>
                ) : (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition-all"
                  >
                    Create Free Account
                  </Link>
                )}
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 max-w-md border-t border-white/10 pt-6">
                <div>
                  <p className="text-2xl font-extrabold text-white">68%</p>
                  <p className="text-xs text-slate-400 mt-0.5">Less Lobby Crowding</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-teal-400">&lt; 1s</p>
                  <p className="text-xs text-slate-400 mt-0.5">Live Socket Sync</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold text-white">24/7</p>
                  <p className="text-xs text-slate-400 mt-0.5">Smart ETA Engine</p>
                </div>
              </div>
            </div>

            {/* Live Queue Preview Card */}
            <div className="lg:col-span-5 animate-fade-in">
              <div className="rounded-3xl bg-white text-navy-900 p-6 shadow-elevated border border-white/20 relative">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                      <Ticket className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Live Preview
                      </p>
                      <p className="text-sm font-bold text-navy-900">
                        {primaryClinic?.name || 'Harborview Family Clinic'}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live
                  </span>
                </div>

                <div className="my-5 rounded-2xl bg-gradient-to-br from-navy-900 to-navy-800 p-5 text-white text-center relative overflow-hidden">
                  <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-teal-500/20 blur-xl" />
                  <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
                    Currently Serving
                  </p>
                  <p className="text-4xl font-extrabold tracking-widest mt-1">
                    {primaryClinic?.queueSummary?.currentlyServingToken || 'HVF-005'}
                  </p>
                  <p className="text-xs text-slate-300 mt-1.5">
                    Auto-updates via Socket.IO
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-teal-600" />
                      Patients Waiting
                    </p>
                    <p className="text-2xl font-extrabold text-navy-900 mt-1">
                      {primaryClinic?.queueSummary?.waitingCount ?? 4}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-teal-600" />
                      Est. New Wait
                    </p>
                    <p className="text-2xl font-extrabold text-navy-900 mt-1">
                      {formatWaitTime(
                        primaryClinic?.queueSummary?.estimatedWaitForNewMinutes ?? 48
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 inline-flex items-center gap-1.5">
                    <BellRing className="w-3.5 h-3.5 text-teal-600" />
                    Instant turn alerts enabled
                  </span>
                  <Link
                    to={primaryClinic ? `/clinics/${primaryClinic.id}` : '/clinics'}
                    className="font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
                  >
                    Book now <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
            Simple &amp; Seamless
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 mt-2">
            From booking to consultation in three steps
          </h2>
          <p className="text-slate-500 mt-3 text-base">
            Designed so both patients and clinic staff stay perfectly synchronized without clipboards or crowded waiting rooms.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: Building2,
              title: 'Find & Select a Clinic',
              desc: 'Browse clinics by name, city, or specialty. View operating hours, available doctors, and live token acceptance status.',
            },
            {
              step: '02',
              icon: Ticket,
              title: 'Book Your Digital Token',
              desc: 'Pick your preferred doctor or diagnostic service and receive an automatically generated unique token number immediately.',
            },
            {
              step: '03',
              icon: Smartphone,
              title: 'Track Live & Arrive on Time',
              desc: 'Watch your queue position and calculated ETA drop in real time via Socket.IO — and step in right when you are called.',
            },
          ].map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="card-surface p-7 relative card-hover">
              <span className="absolute top-6 right-6 text-4xl font-extrabold text-slate-100 select-none">
                {step}
              </span>
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-5">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-navy-900">{title}</h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Dual Role Showcase */}
      <section className="bg-white border-y border-slate-200/70 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-3xl bg-gradient-to-br from-teal-50 to-white border border-teal-100 p-8">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-bold mb-4">
                <Users className="w-3.5 h-3.5" /> For Patients
              </span>
              <h3 className="text-2xl font-extrabold text-navy-900">
                Wait comfortably, never miss your turn
              </h3>
              <ul className="mt-5 space-y-3">
                {[
                  'Search nearby clinics with live wait estimates',
                  'Automatic duplicate-booking prevention',
                  'Real-time Socket.IO queue tracker with turn alerts',
                  'One-tap booking cancellation & full visit history',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-navy-800">
                    <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/clinics" className="btn-teal mt-7">
                Explore Clinics
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-navy-950 to-navy-900 text-white p-8 shadow-elevated">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 text-xs font-bold mb-4">
                <LayoutDashboard className="w-3.5 h-3.5" /> For Clinic Administrators
              </span>
              <h3 className="text-2xl font-extrabold">
                Full command over patient flow &amp; analytics
              </h3>
              <ul className="mt-5 space-y-3">
                {[
                  'Call next, serve, complete, skip, or cancel tokens instantly',
                  'Pause and resume the live queue with custom reasons',
                  'Manage doctors, services, hours, and consultation time',
                  'Visual daily volume, wait trends & completion analytics',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to={isAdmin ? '/admin' : '/login'}
                className="inline-flex items-center gap-2 rounded-xl bg-white text-navy-950 px-5 py-2.5 text-sm font-bold hover:bg-teal-300 transition-colors mt-7"
              >
                {isAdmin ? 'Open Admin Dashboard' : 'Launch Admin Console'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Zap, title: 'Real-Time Sync', desc: 'Instant updates over Socket.IO' },
            { icon: ShieldCheck, title: 'Secure Auth', desc: 'JWT + bcrypt & role guards' },
            { icon: Activity, title: 'Smart ETA', desc: 'Dynamic wait recalculation' },
            { icon: Clock, title: 'Zero Confusion', desc: 'Unique auto token sequences' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card-surface p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-navy-900 text-teal-400 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-navy-900">{title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
