import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  MapPin,
  PauseCircle,
  Radio,
  Ticket,
  Users,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmModal from '../components/common/ConfirmModal';
import TokenStatusBadge from '../components/queue/TokenStatusBadge';
import { formatDateShort, formatTimestampTime, formatWaitTime } from '../utils/formatters';

export const MyBookingsPage = () => {
  const { socket } = useSocket();
  const { toast } = useToast();

  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      const res = await api.getMyBookings();
      setTokens(res.tokens || []);
    } catch (err) {
      toast.error(err.message || 'Could not load your bookings.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  // Refresh bookings automatically on live updates
  useEffect(() => {
    if (!socket) return;
    const handleSummary = () => {
      loadBookings();
    };
    socket.on('clinics:summaryUpdated', handleSummary);
    return () => socket.off('clinics:summaryUpdated', handleSummary);
  }, [socket, loadBookings]);

  const activeBookings = tokens.filter((t) =>
    ['waiting', 'called', 'serving'].includes(t.status)
  );
  const pastBookings = tokens.filter((t) =>
    ['completed', 'cancelled', 'skipped'].includes(t.status)
  );

  const visibleList = tab === 'active' ? activeBookings : pastBookings;

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.cancelToken(cancelTarget.id);
      toast.success(`Token ${cancelTarget.tokenNumber} cancelled.`);
      setCancelTarget(null);
      loadBookings();
    } catch (err) {
      toast.error(err.message || 'Cancellation failed.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading your bookings..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
            Patient Dashboard
          </span>
          <h1 className="text-3xl font-extrabold text-navy-900 mt-1">My Bookings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor active digital tokens live or review your previous clinic visits.
          </p>
        </div>
        <Link to="/clinics" className="btn-teal self-start sm:self-auto">
          <Ticket className="w-4 h-4" />
          Book New Token
        </Link>
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 mb-6">
        <button
          onClick={() => setTab('active')}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            tab === 'active' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Active Queue
          <span className="px-2 py-0.5 rounded-full text-xs bg-teal-50 text-teal-700 font-bold">
            {activeBookings.length}
          </span>
        </button>
        <button
          onClick={() => setTab('history')}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
            tab === 'history' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Previous &amp; Cancelled
          <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600 font-bold">
            {pastBookings.length}
          </span>
        </button>
      </div>

      {visibleList.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={
            tab === 'active'
              ? 'No active digital tokens'
              : 'No past bookings yet'
          }
          description={
            tab === 'active'
              ? 'Find a clinic accepting tokens and book your place in queue in seconds.'
              : 'Completed, skipped, and cancelled tokens will appear here.'
          }
          action={
            tab === 'active' && (
              <Link to="/clinics" className="btn-primary">
                Find Clinics
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {visibleList.map((tok) => {
            const isActive = ['waiting', 'called', 'serving'].includes(tok.status);
            const canCancel = ['waiting', 'called'].includes(tok.status);
            return (
              <div
                key={tok.id}
                className={`card-surface p-5 sm:p-6 transition-all ${
                  isActive ? 'border-teal-200/80 shadow-card' : ''
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`px-4 py-3 rounded-2xl text-center shrink-0 min-w-[100px] ${
                        isActive
                          ? 'bg-navy-900 text-white'
                          : 'bg-slate-100 text-navy-700'
                      }`}
                    >
                      <p className="text-[10px] uppercase tracking-wider font-semibold opacity-70">
                        Token
                      </p>
                      <p className="text-lg font-extrabold tracking-wide mt-0.5">
                        {tok.tokenNumber}
                      </p>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-navy-900">
                          {tok.clinicNameSnapshot}
                        </h3>
                        <TokenStatusBadge status={tok.status} size="sm" />
                        {isActive && tok.queuePaused && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                            <PauseCircle className="w-3 h-3" /> Paused
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-teal-700 mt-0.5">
                        {tok.serviceNameSnapshot}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
                        {tok.clinicCity && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> {tok.clinicCity}
                          </span>
                        )}
                        <span>
                          {formatDateShort(tok.queueDate)} &bull; {formatTimestampTime(tok.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Metrics + Actions */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {isActive && (
                      <div className="flex items-center gap-4 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                        <div>
                          <p className="text-slate-400 font-semibold">Serving</p>
                          <p className="text-sm font-extrabold text-teal-700">
                            {tok.currentlyServingToken || 'Ready'}
                          </p>
                        </div>
                        <div className="w-px h-7 bg-slate-200" />
                        <div>
                          <p className="text-slate-400 font-semibold flex items-center gap-1">
                            <Users className="w-3 h-3" /> Ahead
                          </p>
                          <p className="text-sm font-extrabold text-navy-900">
                            {tok.peopleAhead ?? 0}
                          </p>
                        </div>
                        <div className="w-px h-7 bg-slate-200" />
                        <div>
                          <p className="text-slate-400 font-semibold flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Wait
                          </p>
                          <p className="text-sm font-extrabold text-navy-900">
                            {tok.status === 'serving'
                              ? 'Now'
                              : formatWaitTime(tok.estimatedWaitMinutes)}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {isActive && (
                        <Link
                          to={`/track/${tok.id}`}
                          className="btn-teal py-2 px-4 text-xs"
                        >
                          <Radio className="w-3.5 h-3.5 animate-pulse" />
                          Live Track
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      {canCancel && (
                        <button
                          onClick={() => setCancelTarget(tok)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={confirmCancel}
        loading={cancelling}
        title="Cancel digital token?"
        message={
          cancelTarget
            ? `Cancel token ${cancelTarget.tokenNumber} at ${cancelTarget.clinicNameSnapshot}? Queue positions for other patients will update automatically.`
            : ''
        }
        confirmLabel="Cancel Token"
        cancelLabel="Keep It"
      />
    </div>
  );
};

export default MyBookingsPage;
