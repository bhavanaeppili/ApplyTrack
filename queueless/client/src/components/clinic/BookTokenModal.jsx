import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Stethoscope,
  Ticket,
  Users,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import Modal from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { formatCurrency, formatWaitTime } from '../../utils/formatters';

export const BookTokenModal = ({ open, onClose, clinic, services = [], preselectedServiceId = '', onBooked }) => {
  const { user, demoMode } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const availableServices = services.filter((s) => s.available);

  const [form, setForm] = useState({
    serviceId: '',
    patientName: '',
    patientPhone: '',
    patientAge: '',
    patientGender: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [existingTokenId, setExistingTokenId] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (open) {
      setConfirmedBooking(null);
      setApiError('');
      setExistingTokenId(null);
      setErrors({});
      setForm({
        serviceId: preselectedServiceId || availableServices[0]?.id || '',
        patientName: user?.name || '',
        patientPhone: user?.phone || '',
        patientAge: user?.age ? String(user.age) : '',
        patientGender: user?.gender || '',
        notes: '',
      });
    }
  }, [open, preselectedServiceId, user]);

  const validate = () => {
    const next = {};
    if (!form.serviceId) next.serviceId = 'Please select a doctor or service.';
    if (!form.patientName.trim() || form.patientName.trim().length < 2) {
      next.patientName = 'Please enter the patient full name.';
    }
    if (!form.patientPhone.trim() || form.patientPhone.trim().length < 7) {
      next.patientPhone = 'Please enter a valid contact phone number.';
    }
    if (form.patientAge !== '' && (Number(form.patientAge) < 0 || Number(form.patientAge) > 120)) {
      next.patientAge = 'Age must be between 0 and 120.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setExistingTokenId(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.bookToken({
        clinicId: clinic.id,
        serviceId: form.serviceId,
        patientName: form.patientName.trim(),
        patientPhone: form.patientPhone.trim(),
        patientAge: form.patientAge === '' ? null : Number(form.patientAge),
        patientGender: form.patientGender,
        notes: form.notes.trim(),
      });
      setConfirmedBooking(res);
      toast.success(`Token ${res.token.tokenNumber} booked!`);
      onBooked?.(res);
    } catch (err) {
      setApiError(err.message || 'Could not complete booking.');
      if (err.data?.existingTokenId) {
        setExistingTokenId(err.data.existingTokenId);
      }
      toast.error(err.message || 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!clinic) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={confirmedBooking ? 'Token Confirmed!' : 'Book Digital Token'}
      subtitle={confirmedBooking ? `${clinic.name} • Live Queue Active` : clinic.name}
      size="md"
    >
      {confirmedBooking ? (
        <div className="text-center py-2 animate-slide-up">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <p className="text-sm text-slate-500">Your unique digital token number</p>
          <div className="mt-2 inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-navy-900 text-white shadow-elevated">
            <Ticket className="w-6 h-6 text-teal-400" />
            <span className="text-3xl font-extrabold tracking-wider">
              {confirmedBooking.token.tokenNumber}
            </span>
          </div>

          {demoMode && (
            <div className="mt-4 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              Demo booking stored in memory only (not persisted to a live database).
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                Serving
              </p>
              <p className="text-sm font-bold text-teal-700 mt-1">
                {confirmedBooking.currentlyServingToken || 'Ready'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                Ahead
              </p>
              <p className="text-sm font-bold text-navy-900 mt-1 flex items-center justify-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                {confirmedBooking.token.peopleAhead ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                Est. Wait
              </p>
              <p className="text-sm font-bold text-navy-900 mt-1 flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {formatWaitTime(confirmedBooking.token.estimatedWaitMinutes)}
              </p>
            </div>
          </div>

          <div className="mt-5 text-left rounded-xl bg-teal-50/60 border border-teal-100 p-3.5 text-xs text-navy-800 space-y-1">
            <p>
              <span className="text-slate-500">Patient:</span>{' '}
              <strong>{confirmedBooking.token.patientName}</strong>
            </p>
            <p>
              <span className="text-slate-500">Service / Doctor:</span>{' '}
              <strong>{confirmedBooking.token.serviceNameSnapshot}</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary w-full"
            >
              Done
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(`/track/${confirmedBooking.token.id}`);
              }}
              className="btn-teal w-full"
            >
              Track Live Queue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {apiError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium">{apiError}</p>
                {existingTokenId && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/track/${existingTokenId}`);
                    }}
                    className="mt-1.5 text-xs font-bold text-rose-700 underline hover:text-rose-900"
                  >
                    Open my active token &rarr;
                  </button>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Select Doctor or Service *
            </label>
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {availableServices.map((srv) => {
                const selected = form.serviceId === srv.id;
                return (
                  <button
                    type="button"
                    key={srv.id}
                    onClick={() => setForm((f) => ({ ...f, serviceId: srv.id }))}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      selected
                        ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          selected ? 'bg-teal-600 text-white' : 'bg-slate-100 text-navy-700'
                        }`}
                      >
                        <Stethoscope className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-navy-900 truncate">{srv.name}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {srv.specialty} &bull; {srv.durationMinutes} min
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-navy-800 shrink-0">
                      {srv.fee > 0 ? formatCurrency(srv.fee) : 'Free'}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.serviceId && <p className="text-xs text-rose-600 mt-1">{errors.serviceId}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                Patient Full Name *
              </label>
              <input
                type="text"
                className="input-field"
                value={form.patientName}
                onChange={(e) => setForm((f) => ({ ...f, patientName: e.target.value }))}
                placeholder="e.g., Maya Lin"
              />
              {errors.patientName && (
                <p className="text-xs text-rose-600 mt-1">{errors.patientName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                className="input-field"
                value={form.patientPhone}
                onChange={(e) => setForm((f) => ({ ...f, patientPhone: e.target.value }))}
                placeholder="+1 (555) 234-8910"
              />
              {errors.patientPhone && (
                <p className="text-xs text-rose-600 mt-1">{errors.patientPhone}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                Age (optional)
              </label>
              <input
                type="number"
                min="0"
                max="120"
                className="input-field"
                value={form.patientAge}
                onChange={(e) => setForm((f) => ({ ...f, patientAge: e.target.value }))}
                placeholder="e.g., 29"
              />
              {errors.patientAge && (
                <p className="text-xs text-rose-600 mt-1">{errors.patientAge}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                Gender (optional)
              </label>
              <select
                className="input-field"
                value={form.patientGender}
                onChange={(e) => setForm((f) => ({ ...f, patientGender: e.target.value }))}
              >
                <option value="">Select</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Reason for Visit / Notes (optional)
            </label>
            <textarea
              rows={2}
              className="input-field resize-none"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Brief symptoms or visit notes for the clinic..."
              maxLength={400}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || availableServices.length === 0}
              className="btn-teal"
            >
              {submitting ? 'Generating Token...' : 'Confirm & Get Token'}
              <Ticket className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default BookTokenModal;
