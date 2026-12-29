import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Clock,
  MapPin,
  PauseCircle,
  Radio,
  RefreshCw,
  Stethoscope,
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

export const LiveTrackingPage = () => {
  const { tokenId } = useParams();
  const { socket, connected } = useSocket();
  const { toast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const prevStatusRef = useRef(null);

  const loadToken = useCallback(async () => {
    try {
      const res = await api.getTokenById(tokenId);
      setData(res);
      prevStatusRef.current = res.token?.status;
      setLastUpdated(new Date());
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load token tracking details.');
    } finally {
      setLoading(false);
    }
  }, [tokenId]);

  useEffect(() => {
    loadToken();
  }, [loadToken]);

  // Real-time Socket.IO room subscription for this specific token
  useEffect(() => {
    if (!socket || !tokenId) return;
    socket.emit('join:token', tokenId);

    const handleTokenUpdate = (payload) => {
      if (!payload?.token) return;
      const newStatus = payload.token.status;
      const oldStatus = prevStatusRef.current;

      setData((prev) =>
        prev
          ? {
              ...prev,
              token: payload.token,
              currentlyServingToken: payload.currentlyServingToken,
              queuePaused: payload.queuePaused,
              pauseReason: payload.pauseReason,
              waitingCount: payload.waitingCount,
            }
          : prev
      );
      setLastUpdated(new Date());

      if (oldStatus && oldStatus !== newStatus) {
        if (newStatus === 'called') {
          toast.warning(`Your token ${payload.token.tokenNumber} has been called! Please proceed to the desk.`);
        } else if (newStatus === 'serving') {
          toast.success(`You are now being served (${payload.token.tokenNumber}).`);
        } else if (newStatus === 'completed') {
          toast.success('Consultation completed. Thank you for visiting!');
        } else if (newStatus === 'skipped') {
          toast.warning('Your token was skipped. Please contact the clinic front desk.');
        } else if (newStatus === 'cancelled') {
          toast.info('This token has been cancelled.');
        }
      }
      prevStatusRef.current = newStatus;
    };

    socket.on('token:updated', handleTokenUpdate);
    return () => {
      socket.emit('leave:token', tokenId);
      socket.off('token:updated', handleTokenUpdate);
    };
  }, [socket, tokenId, toast]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await api.cancelToken(tokenId);
      toast.success('Your booking has been cancelled.');
      setCancelModalOpen(false);
      await loadToken();
    } catch (err) {
      toast.error(err.message || 'Could not cancel token.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Connecting to live queue..." />;
  if (error || !data?.token) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={Ticket}
          title="Token unavailable"
          description={error || 'This token could not be found or you do not have access.'}
          action={
            <Link to="/bookings" className="btn-primary">
              Go to My Bookings
            </Link>
          }
        />
      </div>
    );
  }

  const { token, clinic, currentlyServingToken, queuePaused, pauseReason, waitingCount } = data;
  const isActive = ['waiting', 'called', 'serving'].includes(token.status);
  const canCancel = ['waiting', 'called'].includes(token.status);

  // Progress bar calculation
  const totalWaitBasis = Math.max(1, (waitingCount || 1));
  const progressPercent =
    token.status === 'serving' || token.status === 'completed'
      ? 100
      : token.status === 'called'
      ? 90
      : token.status === 'waiting'
      ? Math.max(12, Math.min(85, Math.round(((totalWaitBasis - (token.peopleAhead || 0)) / totalWaitBasis) * 100)))
      : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link
          to="/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Bookings
        </Link>

        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
              connected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${connected ? 'animate-pulse text-emerald-500' : ''}`} />
            {connected ? 'Live Tracking Active' : 'Reconnecting'}
          </span>
          <button
            onClick={loadToken}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-navy-900 hover:bg-slate-50 transition-colors"
            title="Refresh queue status"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Urgent Alerts */}
      {token.status === 'called' && (
        <div className="mb-6 p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-soft flex items-center gap-4 animate-pulse-soft">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <BellRing className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-amber-900">It&apos;s your turn!</h2>
            <p className="text-sm text-amber-800">
              Token <strong>{token.tokenNumber}</strong> has been called. Please proceed to{' '}
              <strong>{token.serviceDetails?.roomNumber || 'the consultation desk'}</strong>.
            </p>
          </div>
        </div>
      )}

      {token.status === 'serving' && (
        <div className="mb-6 p-5 rounded-2xl bg-teal-50 border-2 border-teal-300 shadow-soft flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-teal-900">You are currently being served</h2>
            <p className="text-sm text-teal-800">
              Consultation in progress with <strong>{token.serviceNameSnapshot}</strong>.
            </p>
          </div>
        </div>
      )}

      {queuePaused && isActive && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-3">
          <PauseCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-sm">
            <strong>Queue is paused temporarily.</strong>{' '}
            {pauseReason || 'The clinic administrator will resume shortly.'}
          </p>
        </div>
      )}

      {/* Main Live Ticket Card */}
      <div className="card-surface overflow-hidden shadow-elevated">
        <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-teal-900 text-white p-7 sm:p-9 relative">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-300">
                Your Digital Token
              </p>
              <p className="text-5xl sm:text-6xl font-extrabold tracking-widest mt-1">
                {token.tokenNumber}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-teal-400" />
                  {clinic?.name || token.clinicNameSnapshot}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-teal-400" />
                  {token.serviceNameSnapshot}
                </span>
              </div>
            </div>
            <TokenStatusBadge status={token.status} />
          </div>

          {/* Progress Bar */}
          {isActive && (
            <div className="mt-8">
              <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                <span>Queue Progress</span>
                <span className="font-bold text-teal-300">{progressPercent}%</span>
              </div>
              <div className="h-3 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-700"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 border-b border-slate-100">
          <div className="p-6 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Currently Serving
            </p>
            <p className="text-3xl font-extrabold text-teal-700 mt-1.5">
              {currentlyServingToken || 'Ready'}
            </p>
          </div>
          <div className="p-6 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
              <Users className="w-3.5 h-3.5" /> People Ahead
            </p>
            <p className="text-3xl font-extrabold text-navy-900 mt-1.5">
              {isActive ? token.peopleAhead ?? 0 : '—'}
            </p>
          </div>
          <div className="p-6 text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Estimated Wait
            </p>
            <p className="text-3xl font-extrabold text-navy-900 mt-1.5">
              {token.status === 'serving'
                ? 'Now'
                : token.status === 'waiting' || token.status === 'called'
                ? formatWaitTime(token.estimatedWaitMinutes)
                : '—'}
            </p>
          </div>
        </div>

        {/* Details & Actions */}
        <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 text-xs flex-1">
            <div>
              <p className="text-slate-400 font-semibold">Patient</p>
              <p className="text-navy-900 font-bold mt-0.5">{token.patientName}</p>
            </div>
            <div>
              <p className="text-slate-400 font-semibold">Date</p>
              <p className="text-navy-900 font-bold mt-0.5">{formatDateShort(token.queueDate)}</p>
            </div>
            <div>
              <p className="text-slate-400 font-semibold">Booked At</p>
              <p className="text-navy-900 font-bold mt-0.5">
                {formatTimestampTime(token.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-slate-400 font-semibold">Last Synced</p>
              <p className="text-navy-900 font-bold mt-0.5">
                {lastUpdated ? formatTimestampTime(lastUpdated.toISOString()) : '—'}
              </p>
            </div>
          </div>

          {canCancel && (
            <button
              onClick={() => setCancelModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-colors shrink-0"
            >
              <XCircle className="w-4 h-4" />
              Cancel Booking
            </button>
          )}
        </div>
      </div>

      {/* Clinic Location Note */}
      {clinic && (
        <div className="mt-6 card-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm">
            <p className="font-bold text-navy-900">{clinic.name}</p>
            <p className="text-slate-500 text-xs mt-0.5">
              {clinic.address}, {clinic.city} {clinic.phone ? `• ${clinic.phone}` : ''}
            </p>
          </div>
          <Link to={`/clinics/${clinic.id}`} className="btn-secondary text-xs py-2 px-4">
            View Clinic Info
          </Link>
        </div>
      )}

      <ConfirmModal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel this digital token?"
        message={`Are you sure you want to cancel token ${token.tokenNumber} at ${clinic?.name || token.clinicNameSnapshot}? Your place in queue will be released immediately for other patients.`}
        confirmLabel="Yes, Cancel Token"
        cancelLabel="Keep My Spot"
      />
    </div>
  );
};

export default LiveTrackingPage;
