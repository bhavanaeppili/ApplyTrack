import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  Users,
  Ticket,
  Settings,
} from 'lucide-react';
import { api } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import { useToast } from '../../context/ToastContext';
import StatCard from '../../components/admin/StatCard';
import TokenStatusBadge from '../../components/queue/TokenStatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatTimestampTime, formatWaitTime } from '../../utils/formatters';

export const AdminDashboardPage = () => {
  const { socket } = useSocket();
  const { toast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.getAdminDashboard();
      setData(res);
    } catch (err) {
      toast.error(err.message || 'Could not load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const clinicId = data?.clinic?.id;
    if (!socket || !clinicId) return;
    socket.emit('join:admin', clinicId);
    const onQueueUpdate = (payload) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              clinic: payload.clinic,
              stats: payload.stats,
              currentlyServingToken: payload.currentlyServingToken,
              tokens: payload.adminTokens || prev.tokens,
              servingToken: (payload.adminTokens || []).find((t) => t.status === 'serving') || null,
            }
          : prev
      );
    };
    socket.on('admin:queueUpdated', onQueueUpdate);
    return () => {
      socket.emit('leave:admin', clinicId);
      socket.off('admin:queueUpdated', onQueueUpdate);
    };
  }, [socket, data?.clinic?.id]);

  const handleCallNext = async () => {
    setBusy(true);
    try {
      const res = await api.callNextPatient();
      toast.success(res.message);
      setData((prev) => ({ ...prev, ...res }));
    } catch (err) {
      toast.error(err.message || 'Could not call next patient.');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePause = async () => {
    if (!data?.clinic) return;
    setBusy(true);
    try {
      const nextPaused = !data.clinic.queuePaused;
      const res = await api.togglePauseQueue(nextPaused);
      toast.success(res.message);
      setData((prev) => ({ ...prev, ...res }));
    } catch (err) {
      toast.error(err.message || 'Could not update queue status.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteCurrent = async (tokenId) => {
    setBusy(true);
    try {
      const res = await api.updateTokenStatus(tokenId, 'completed');
      toast.success(res.message);
      setData((prev) => ({ ...prev, ...res }));
    } catch (err) {
      toast.error(err.message || 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading clinic dashboard..." />;
  if (!data?.clinic) return null;

  const { clinic, stats, tokens = [], servingToken } = data;
  const activeUpcoming = tokens.filter((t) => ['called', 'waiting'].includes(t.status)).slice(0, 6);

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
              {clinic.name}
            </h1>
            {clinic.queuePaused ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                <PauseCircle className="w-3.5 h-3.5" /> Paused
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Queue Running
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {clinic.specialty} &bull; {clinic.city} &bull; Avg. {clinic.avgConsultationMinutes} min/visit
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleTogglePause}
            disabled={busy}
            className={clinic.queuePaused ? 'btn-teal' : 'btn-secondary'}
          >
            {clinic.queuePaused ? (
              <>
                <PlayCircle className="w-4 h-4" /> Resume Queue
              </>
            ) : (
              <>
                <PauseCircle className="w-4 h-4" /> Pause Queue
              </>
            )}
          </button>
          <button
            onClick={handleCallNext}
            disabled={busy || clinic.queuePaused || stats.strictWaitingCount === 0}
            className="btn-primary"
          >
            <BellRing className="w-4 h-4 text-teal-400" />
            Call Next Patient
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Patients Today"
          value={stats.totalToday}
          subtitle={`Next token: ${stats.nextSequencePreview}`}
          icon={Ticket}
          accent="navy"
        />
        <StatCard
          title="Currently Waiting"
          value={stats.waitingCount}
          subtitle={`${stats.calledCount} called • ${stats.strictWaitingCount} waiting`}
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="Patients Served"
          value={stats.completedCount}
          subtitle={`${stats.cancelledCount} cancelled • ${stats.skippedCount} skipped`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Avg. Wait Time"
          value={formatWaitTime(stats.avgWaitMinutes)}
          subtitle={`Target: ${clinic.avgConsultationMinutes} min/visit`}
          icon={Clock}
          accent="teal"
        />
      </div>

      {/* Live Queue Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Currently Serving Spotlight */}
        <div className="rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-teal-900 text-white p-6 flex flex-col justify-between shadow-elevated">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-300">
                Currently Serving
              </span>
              {servingToken && <TokenStatusBadge status="serving" size="sm" />}
            </div>

            {servingToken ? (
              <div>
                <p className="text-5xl font-extrabold tracking-widest">
                  {servingToken.tokenNumber}
                </p>
                <p className="text-lg font-bold text-white mt-3">{servingToken.patientName}</p>
                <p className="text-sm text-teal-300 mt-0.5">{servingToken.serviceNameSnapshot}</p>
                {servingToken.notes && (
                  <p className="text-xs text-slate-300 mt-3 p-3 rounded-xl bg-white/10">
                    &ldquo;{servingToken.notes}&rdquo;
                  </p>
                )}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-2xl font-bold text-white/80">No active consultation</p>
                <p className="text-xs text-slate-400 mt-1">
                  Call or mark a patient as serving to begin.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-white/15 flex flex-col gap-2">
            {servingToken && (
              <button
                onClick={() => handleCompleteCurrent(servingToken.id)}
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-extrabold text-navy-950 hover:bg-teal-300 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark Completed
              </button>
            )}
            <Link
              to="/admin/queue"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Open Full Queue Controls
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Up Next Queue List */}
        <div className="lg:col-span-2 card-surface p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-extrabold text-navy-900">Up Next in Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live order synchronized across all patient devices
              </p>
            </div>
            <Link
              to="/admin/queue"
              className="text-xs font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
            >
              Manage all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {activeUpcoming.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              All patients have been served. Waiting for new digital tokens...
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {activeUpcoming.map((tok) => (
                <div
                  key={tok.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="px-3 py-2 rounded-xl bg-slate-100 text-navy-900 font-extrabold text-sm min-w-[82px] text-center">
                      {tok.tokenNumber}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-navy-900">{tok.patientName}</p>
                      <p className="text-xs text-slate-500">
                        {tok.serviceNameSnapshot} &bull; {formatTimestampTime(tok.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <TokenStatusBadge status={tok.status} size="sm" />
                    <span className="text-xs font-semibold text-slate-500 min-w-[60px] text-right">
                      ~{formatWaitTime(tok.estimatedWaitMinutes)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Accepting new tokens:{' '}
              <strong className={clinic.isAcceptingTokens ? 'text-emerald-700' : 'text-rose-600'}>
                {clinic.isAcceptingTokens ? 'Open' : 'Closed'}
              </strong>
            </span>
            <Link
              to="/admin/clinic"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:text-teal-700"
            >
              <Settings className="w-3.5 h-3.5" /> Clinic Settings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
