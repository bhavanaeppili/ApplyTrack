import React, { useCallback, useEffect, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  PauseCircle,
  Play,
  PlayCircle,
  SkipForward,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import { useToast } from '../../context/ToastContext';
import TokenStatusBadge from '../../components/queue/TokenStatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { formatTimestampTime, formatWaitTime } from '../../utils/formatters';

export const AdminQueuePage = () => {
  const { socket } = useSocket();
  const { toast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');
  const [busyId, setBusyId] = useState(null);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [pauseReason, setPauseReason] = useState('');

  const loadQueue = useCallback(async () => {
    try {
      const res = await api.getAdminQueue();
      setData(res);
    } catch (err) {
      toast.error(err.message || 'Failed to load queue.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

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
    setBusyId('call-next');
    try {
      const res = await api.callNextPatient();
      toast.success(res.message);
      setData((prev) => ({ ...prev, ...res }));
    } catch (err) {
      toast.error(err.message || 'No waiting patients to call.');
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (tokenId, status) => {
    setBusyId(tokenId);
    try {
      const res = await api.updateTokenStatus(tokenId, status);
      toast.success(res.message);
      setData((prev) => ({ ...prev, ...res }));
    } catch (err) {
      toast.error(err.message || 'Status update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handlePauseToggle = async (paused, reason = '') => {
    setBusyId('pause');
    try {
      const res = await api.togglePauseQueue(paused, reason);
      toast.success(res.message);
      setData((prev) => ({ ...prev, ...res }));
      setPauseModalOpen(false);
      setPauseReason('');
    } catch (err) {
      toast.error(err.message || 'Failed to pause/resume queue.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAcceptingToggle = async () => {
    if (!data?.clinic) return;
    setBusyId('accepting');
    try {
      const next = !data.clinic.isAcceptingTokens;
      const res = await api.updateClinicSettings({ isAcceptingTokens: next });
      toast.success(next ? 'Clinic is now accepting new tokens.' : 'New token bookings paused.');
      setData((prev) => ({ ...prev, ...res }));
    } catch (err) {
      toast.error(err.message || 'Failed to toggle token acceptance.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading live queue..." />;
  if (!data?.clinic) return null;

  const { clinic, tokens = [], stats } = data;

  const filteredTokens = tokens.filter((t) => {
    if (filter === 'active') return ['serving', 'called', 'waiting'].includes(t.status);
    if (filter === 'completed') return t.status === 'completed';
    if (filter === 'closed') return ['cancelled', 'skipped'].includes(t.status);
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">Queue Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Control token order in real time. Every action updates patient trackers immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={loadQueue}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={handleAcceptingToggle}
            disabled={busyId === 'accepting'}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              clinic.isAcceptingTokens
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
            }`}
          >
            {clinic.isAcceptingTokens ? 'Accepting Tokens: ON' : 'Accepting Tokens: OFF'}
          </button>

          {clinic.queuePaused ? (
            <button
              onClick={() => handlePauseToggle(false)}
              disabled={busyId === 'pause'}
              className="btn-teal"
            >
              <PlayCircle className="w-4 h-4" />
              Resume Queue
            </button>
          ) : (
            <button
              onClick={() => setPauseModalOpen(true)}
              disabled={busyId === 'pause'}
              className="btn-secondary"
            >
              <PauseCircle className="w-4 h-4 text-amber-600" />
              Pause Queue
            </button>
          )}

          <button
            onClick={handleCallNext}
            disabled={busyId === 'call-next' || clinic.queuePaused || stats.strictWaitingCount === 0}
            className="btn-primary"
          >
            <BellRing className="w-4 h-4 text-teal-400" />
            Call Next Patient
          </button>
        </div>
      </div>

      {clinic.queuePaused && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm">
            <PauseCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              <strong>Queue is currently paused.</strong>{' '}
              {clinic.pauseReason || 'Patients see a temporary pause notice on their tracker.'}
            </span>
          </div>
          <button
            onClick={() => handlePauseToggle(false)}
            className="text-xs font-bold px-3.5 py-1.5 rounded-lg bg-amber-600 text-white hover:bg-amber-700"
          >
            Resume Now
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70">
          {[
            { id: 'active', label: `Active (${stats.waitingCount + stats.servingCount})` },
            { id: 'all', label: `All Today (${stats.totalToday})` },
            { id: 'completed', label: `Completed (${stats.completedCount})` },
            { id: 'closed', label: `Skipped / Cancelled (${stats.cancelledCount + stats.skippedCount})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                filter === t.id ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500">
          Now serving:{' '}
          <strong className="text-teal-700">{data.currentlyServingToken || 'None'}</strong>
        </p>
      </div>

      {/* Queue Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Token</th>
                <th className="py-3.5 px-4">Patient</th>
                <th className="py-3.5 px-4">Service / Doctor</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Est. Wait</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredTokens.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No tokens in this view right now.
                  </td>
                </tr>
              ) : (
                filteredTokens.map((tok) => {
                  const isBusy = busyId === tok.id;
                  return (
                    <tr
                      key={tok.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        tok.status === 'serving' ? 'bg-teal-50/40' : ''
                      }`}
                    >
                      <td className="py-4 px-5">
                        <span className="inline-flex px-2.5 py-1 rounded-lg bg-navy-900 text-white font-extrabold text-xs tracking-wider">
                          {tok.tokenNumber}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {formatTimestampTime(tok.createdAt)}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-bold text-navy-900">{tok.patientName}</p>
                        <p className="text-xs text-slate-500">{tok.patientPhone}</p>
                        {tok.notes && (
                          <p className="text-[11px] text-slate-400 italic max-w-[200px] truncate mt-0.5">
                            {tok.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-medium text-navy-800">{tok.serviceNameSnapshot}</p>
                        {tok.serviceDetails?.roomNumber && (
                          <p className="text-xs text-slate-400">{tok.serviceDetails.roomNumber}</p>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <TokenStatusBadge status={tok.status} size="sm" />
                      </td>
                      <td className="py-4 px-4 text-xs font-semibold text-navy-700">
                        {tok.status === 'waiting' || tok.status === 'called'
                          ? formatWaitTime(tok.estimatedWaitMinutes)
                          : tok.actualWaitMinutes
                          ? `${tok.actualWaitMinutes} min actual`
                          : '—'}
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {tok.status === 'waiting' && (
                            <button
                              disabled={isBusy}
                              onClick={() => handleStatusChange(tok.id, 'called')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold hover:bg-amber-100 disabled:opacity-40"
                              title="Call patient"
                            >
                              <BellRing className="w-3.5 h-3.5" /> Call
                            </button>
                          )}
                          {['waiting', 'called'].includes(tok.status) && (
                            <button
                              disabled={isBusy}
                              onClick={() => handleStatusChange(tok.id, 'serving')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 disabled:opacity-40"
                              title="Mark as serving"
                            >
                              <Play className="w-3.5 h-3.5" /> Serve
                            </button>
                          )}
                          {['serving', 'called'].includes(tok.status) && (
                            <button
                              disabled={isBusy}
                              onClick={() => handleStatusChange(tok.id, 'completed')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-40"
                              title="Complete consultation"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Done
                            </button>
                          )}
                          {['waiting', 'called'].includes(tok.status) && (
                            <>
                              <button
                                disabled={isBusy}
                                onClick={() => handleStatusChange(tok.id, 'skipped')}
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 text-xs font-bold hover:bg-orange-100 disabled:opacity-40"
                                title="Skip token"
                              >
                                <SkipForward className="w-3.5 h-3.5" />
                              </button>
                              <button
                                disabled={isBusy}
                                onClick={() => handleStatusChange(tok.id, 'cancelled')}
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold hover:bg-rose-100 disabled:opacity-40"
                                title="Cancel token"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {['skipped', 'cancelled'].includes(tok.status) && (
                            <button
                              disabled={isBusy}
                              onClick={() => handleStatusChange(tok.id, 'waiting')}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-navy-800 text-xs font-bold hover:bg-slate-200"
                            >
                              Restore
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pause Reason Modal */}
      <Modal
        open={pauseModalOpen}
        onClose={() => setPauseModalOpen(false)}
        title="Pause Live Queue"
        subtitle="Patients currently tracking their token will see this message instantly."
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Reason for Pause (optional)
            </label>
            <input
              type="text"
              className="input-field"
              value={pauseReason}
              onChange={(e) => setPauseReason(e.target.value)}
              placeholder="e.g., Doctor lunch break until 1:30 PM"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button onClick={() => setPauseModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={() => handlePauseToggle(true, pauseReason)}
              disabled={busyId === 'pause'}
              className="btn-primary bg-amber-600 hover:bg-amber-700"
            >
              Pause Queue
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminQueuePage;
