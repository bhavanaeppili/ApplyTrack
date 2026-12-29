import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Mail,
  MapPin,
  PauseCircle,
  Phone,
  Star,
  Stethoscope,
  Ticket,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import BookTokenModal from '../components/clinic/BookTokenModal';
import TokenStatusBadge from '../components/queue/TokenStatusBadge';
import {
  formatCurrency,
  formatTime24To12,
  formatWaitTime,
  getClinicAccentClasses,
} from '../utils/formatters';

export const ClinicDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const { socket } = useSocket();
  const { toast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState('');

  const loadClinic = useCallback(async () => {
    try {
      const res = await api.getClinicById(id);
      setData(res);
      setError('');
    } catch (err) {
      setError(err.message || 'Clinic not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadClinic();
  }, [loadClinic]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit('join:clinic', id);

    const handleQueueUpdate = (payload) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              clinic: payload.clinic,
              currentlyServingToken: payload.currentlyServingToken,
              stats: payload.stats,
              activeQueue: (payload.tokens || []).filter((t) =>
                ['serving', 'called', 'waiting'].includes(t.status)
              ),
            }
          : prev
      );
    };

    socket.on('queue:updated', handleQueueUpdate);
    return () => {
      socket.emit('leave:clinic', id);
      socket.off('queue:updated', handleQueueUpdate);
    };
  }, [socket, id]);

  const handleBookClick = (serviceId = '') => {
    if (!isAuthenticated) {
      toast.info('Please log in to book a digital token.');
      navigate('/login', { state: { from: `/clinics/${id}` } });
      return;
    }
    if (isAdmin) {
      toast.warning('Admin accounts cannot book patient tokens. Use a patient account to book.');
      return;
    }
    setSelectedServiceId(serviceId);
    setBookingOpen(true);
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading clinic details..." />;
  if (error || !data?.clinic) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={MapPin}
          title="Clinic not found"
          description={error || 'The requested clinic could not be loaded.'}
          action={
            <Link to="/clinics" className="btn-primary">
              Back to Clinics
            </Link>
          }
        />
      </div>
    );
  }

  const { clinic, services = [], stats, currentlyServingToken, activeQueue = [] } = data;
  const accent = getClinicAccentClasses(clinic.imageAccent);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <Link
        to="/clinics"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-900 mb-5 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Clinic Directory
      </Link>

      {/* Hero Banner */}
      <div className={`rounded-3xl bg-gradient-to-br ${accent} p-6 sm:p-9 shadow-elevated mb-8`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold">
                {clinic.specialty}
              </span>
              {clinic.queuePaused ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-navy-950 text-xs font-bold">
                  <PauseCircle className="w-3.5 h-3.5" />
                  Queue Paused
                </span>
              ) : clinic.isAcceptingTokens ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/25 border border-emerald-300/40 text-emerald-100 text-xs font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                  Accepting Tokens
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-rose-500/30 border border-rose-300/40 text-rose-100 text-xs font-bold">
                  Not Accepting Tokens
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 text-xs font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                {clinic.rating?.toFixed(1)} ({clinic.totalReviews || 120} reviews)
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{clinic.name}</h1>
            <p className="text-sm sm:text-base text-white/85 mt-2.5 leading-relaxed">
              {clinic.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-white/90">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-teal-300" />
                {clinic.address}, {clinic.city}
              </span>
              {clinic.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-teal-300" />
                  {clinic.phone}
                </span>
              )}
              {clinic.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-teal-300" />
                  {clinic.email}
                </span>
              )}
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 min-w-[240px] shrink-0">
            <p className="text-xs uppercase tracking-widest font-semibold text-white/75">
              Currently Serving
            </p>
            <p className="text-4xl font-extrabold tracking-wider mt-1">
              {currentlyServingToken || 'Ready'}
            </p>
            <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/15 text-xs">
              <div>
                <p className="text-white/70">In Queue</p>
                <p className="text-lg font-bold">{stats?.waitingCount ?? 0}</p>
              </div>
              <div>
                <p className="text-white/70">Est. Wait</p>
                <p className="text-lg font-bold">
                  {stats?.waitingCount === 0
                    ? '0 min'
                    : formatWaitTime(stats?.estimatedWaitForNewMinutes ?? 0)}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleBookClick()}
              disabled={!clinic.isAcceptingTokens}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-4 py-3 text-sm font-extrabold text-navy-950 hover:bg-teal-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Ticket className="w-4 h-4" />
              {clinic.isAcceptingTokens ? 'Book Digital Token' : 'Tokens Closed'}
            </button>
          </div>
        </div>
      </div>

      {clinic.queuePaused && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-3">
          <PauseCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="text-sm">
            <strong>Queue is temporarily paused.</strong>{' '}
            {clinic.pauseReason || 'Please check back shortly for resumed service.'}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Left: Services & Doctors */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card-surface p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-extrabold text-navy-900">Doctors &amp; Services</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose a specialist or service to reserve your place in line
                </p>
              </div>
              <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
                {services.length} available
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-teal-200 hover:shadow-soft transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-navy-900 text-teal-400 flex items-center justify-center shrink-0">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          srv.available
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {srv.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-navy-900 mt-3">{srv.name}</h3>
                    <p className="text-xs font-medium text-teal-700">{srv.specialty}</p>
                    {srv.qualification && (
                      <p className="text-xs text-slate-500 mt-1">{srv.qualification}</p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {srv.durationMinutes} min
                      </span>
                      <span className="font-bold text-navy-900">
                        {srv.fee > 0 ? formatCurrency(srv.fee) : 'Free'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleBookClick(srv.id)}
                      disabled={!clinic.isAcceptingTokens || !srv.available}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Operating Hours */}
          <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-navy-900">Operating Hours</h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  {formatTime24To12(clinic.operatingHours?.open)} –{' '}
                  {formatTime24To12(clinic.operatingHours?.close)}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(clinic.operatingHours?.days || []).map((day) => (
                    <span
                      key={day}
                      className="px-2 py-0.5 rounded-md bg-slate-100 text-navy-700 text-[11px] font-semibold"
                    >
                      {day}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Avg. Consultation
              </p>
              <p className="text-2xl font-extrabold text-navy-900">
                {clinic.avgConsultationMinutes} min
              </p>
            </div>
          </div>
        </div>

        {/* Right: Live Public Queue Snapshot */}
        <div className="card-surface p-6 h-fit">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-navy-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-600" />
              Live Queue
            </h2>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Real-Time
            </span>
          </div>

          {activeQueue.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No patients currently waiting. Book now to be first in line!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {activeQueue.map((tok) => (
                <div
                  key={tok.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                    tok.status === 'serving'
                      ? 'bg-teal-50 border-teal-200'
                      : tok.status === 'called'
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-slate-50/70 border-slate-100'
                  }`}
                >
                  <div>
                    <p className="text-sm font-extrabold text-navy-900">{tok.tokenNumber}</p>
                    <p className="text-[11px] text-slate-500 truncate max-w-[140px]">
                      {tok.serviceNameSnapshot}
                    </p>
                  </div>
                  <div className="text-right">
                    <TokenStatusBadge status={tok.status} size="sm" />
                    {tok.status === 'waiting' && (
                      <p className="text-[10px] font-medium text-slate-500 mt-1">
                        ~{formatWaitTime(tok.estimatedWaitMinutes)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <BookTokenModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        clinic={clinic}
        services={services}
        preselectedServiceId={selectedServiceId}
        onBooked={() => loadClinic()}
      />
    </div>
  );
};

export default ClinicDetailsPage;
