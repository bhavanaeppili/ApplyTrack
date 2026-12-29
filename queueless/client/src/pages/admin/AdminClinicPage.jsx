import React, { useCallback, useEffect, useState } from 'react';
import { Building2, Edit3, Plus, Save, Stethoscope, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatCurrency } from '../../utils/formatters';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const EMPTY_SERVICE = {
  name: '',
  type: 'doctor',
  specialty: '',
  qualification: '',
  roomNumber: '',
  durationMinutes: 15,
  fee: 50,
  available: true,
};

export const AdminClinicPage = () => {
  const { toast } = useToast();

  const [clinic, setClinic] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingClinic, setSavingClinic] = useState(false);

  const [serviceModal, setServiceModal] = useState({ open: false, editing: null });
  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
  const [savingService, setSavingService] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const res = await api.getAdminDashboard();
      setClinic(res.clinic);
      setServices(res.services || []);
    } catch (err) {
      toast.error(err.message || 'Could not load clinic settings.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveClinic = async (e) => {
    e.preventDefault();
    if (!clinic.name.trim()) {
      toast.error('Clinic name is required.');
      return;
    }
    setSavingClinic(true);
    try {
      const res = await api.updateClinicSettings({
        name: clinic.name,
        specialty: clinic.specialty,
        description: clinic.description,
        address: clinic.address,
        city: clinic.city,
        phone: clinic.phone,
        email: clinic.email,
        operatingHours: clinic.operatingHours,
        avgConsultationMinutes: Number(clinic.avgConsultationMinutes),
        isAcceptingTokens: clinic.isAcceptingTokens,
      });
      setClinic(res.clinic);
      toast.success('Clinic details & operating hours saved.');
    } catch (err) {
      toast.error(err.message || 'Could not update clinic settings.');
    } finally {
      setSavingClinic(false);
    }
  };

  const toggleDay = (day) => {
    setClinic((prev) => {
      const days = prev.operatingHours?.days || [];
      const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
      return { ...prev, operatingHours: { ...prev.operatingHours, days: next } };
    });
  };

  const openAddService = () => {
    setServiceForm(EMPTY_SERVICE);
    setServiceModal({ open: true, editing: null });
  };

  const openEditService = (srv) => {
    setServiceForm({
      name: srv.name || '',
      type: srv.type || 'doctor',
      specialty: srv.specialty || '',
      qualification: srv.qualification || '',
      roomNumber: srv.roomNumber || '',
      durationMinutes: srv.durationMinutes || 15,
      fee: srv.fee || 0,
      available: srv.available !== false,
    });
    setServiceModal({ open: true, editing: srv });
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (serviceForm.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    setSavingService(true);
    try {
      if (serviceModal.editing) {
        const res = await api.updateService(serviceModal.editing.id, serviceForm);
        setServices(res.services);
        toast.success('Service updated.');
      } else {
        const res = await api.addService(serviceForm);
        setServices(res.services);
        toast.success('Service added.');
      }
      setServiceModal({ open: false, editing: null });
    } catch (err) {
      toast.error(err.message || 'Could not save service.');
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async () => {
    if (!deleteTarget) return;
    try {
      const res = await api.deleteService(deleteTarget.id);
      setServices(res.services);
      toast.success('Service removed.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || 'Could not delete service.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading clinic management..." />;
  if (!clinic) return null;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
          Clinic &amp; Doctors Management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure clinic profile, operating hours, consultation duration, and available providers.
        </p>
      </div>

      {/* Clinic Settings Form */}
      <form onSubmit={handleSaveClinic} className="card-surface p-6 sm:p-7 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-teal-400 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-navy-900">Clinic Profile &amp; Hours</h2>
              <p className="text-xs text-slate-500">Code: {clinic.code}</p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <span className="text-xs font-bold text-navy-800">Accepting Tokens</span>
            <input
              type="checkbox"
              checked={Boolean(clinic.isAcceptingTokens)}
              onChange={(e) => setClinic((c) => ({ ...c, isAcceptingTokens: e.target.checked }))}
              className="w-4 h-4 accent-teal-600 rounded"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">Clinic Name</label>
            <input
              type="text"
              className="input-field"
              value={clinic.name || ''}
              onChange={(e) => setClinic((c) => ({ ...c, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">Specialty</label>
            <input
              type="text"
              className="input-field"
              value={clinic.specialty || ''}
              onChange={(e) => setClinic((c) => ({ ...c, specialty: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">Address</label>
            <input
              type="text"
              className="input-field"
              value={clinic.address || ''}
              onChange={(e) => setClinic((c) => ({ ...c, address: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">City</label>
            <input
              type="text"
              className="input-field"
              value={clinic.city || ''}
              onChange={(e) => setClinic((c) => ({ ...c, city: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">Phone</label>
            <input
              type="text"
              className="input-field"
              value={clinic.phone || ''}
              onChange={(e) => setClinic((c) => ({ ...c, phone: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Avg. Consultation Time (minutes)
            </label>
            <input
              type="number"
              min="3"
              max="120"
              className="input-field"
              value={clinic.avgConsultationMinutes ?? 12}
              onChange={(e) =>
                setClinic((c) => ({ ...c, avgConsultationMinutes: e.target.value }))
              }
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">Description</label>
          <textarea
            rows={2}
            className="input-field resize-none"
            value={clinic.description || ''}
            onChange={(e) => setClinic((c) => ({ ...c, description: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">Opening Time</label>
            <input
              type="time"
              className="input-field"
              value={clinic.operatingHours?.open || '08:30'}
              onChange={(e) =>
                setClinic((c) => ({
                  ...c,
                  operatingHours: { ...c.operatingHours, open: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">Closing Time</label>
            <input
              type="time"
              className="input-field"
              value={clinic.operatingHours?.close || '18:30'}
              onChange={(e) =>
                setClinic((c) => ({
                  ...c,
                  operatingHours: { ...c.operatingHours, close: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800 mb-1.5">
              Operating Days
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_DAYS.map((day) => {
                const active = (clinic.operatingHours?.days || []).includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      active
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-slate-100">
          <button type="submit" disabled={savingClinic} className="btn-primary">
            <Save className="w-4 h-4" />
            {savingClinic ? 'Saving Settings...' : 'Save Clinic Settings'}
          </button>
        </div>
      </form>

      {/* Doctors & Services CRUD */}
      <div className="card-surface p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Doctors &amp; Services</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage the doctors and diagnostic services patients can book.
            </p>
          </div>
          <button onClick={openAddService} className="btn-teal">
            <Plus className="w-4 h-4" />
            Add Doctor / Service
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((srv) => (
            <div
              key={srv.id}
              className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/40 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-navy-900">{srv.name}</h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          srv.available
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {srv.available ? 'Active' : 'Unavailable'}
                      </span>
                    </div>
                    <p className="text-xs text-teal-700 font-medium">{srv.specialty}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {srv.durationMinutes} min &bull; {formatCurrency(srv.fee)}
                      {srv.roomNumber ? ` • ${srv.roomNumber}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEditService(srv)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-200/60"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(srv)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add/Edit Service Modal */}
      <Modal
        open={serviceModal.open}
        onClose={() => setServiceModal({ open: false, editing: null })}
        title={serviceModal.editing ? 'Edit Doctor / Service' : 'Add Doctor / Service'}
        size="md"
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">Name *</label>
              <input
                type="text"
                className="input-field"
                value={serviceForm.name}
                onChange={(e) => setServiceForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Dr. Elena Shaw or Lab Panel"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">Type</label>
              <select
                className="input-field"
                value={serviceForm.type}
                onChange={(e) => setServiceForm((f) => ({ ...f, type: e.target.value }))}
              >
                <option value="doctor">Doctor</option>
                <option value="service">Service / Lab</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">Specialty</label>
              <input
                type="text"
                className="input-field"
                value={serviceForm.specialty}
                onChange={(e) => setServiceForm((f) => ({ ...f, specialty: e.target.value }))}
                placeholder="e.g., Pediatrics"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                Qualification / Note
              </label>
              <input
                type="text"
                className="input-field"
                value={serviceForm.qualification}
                onChange={(e) => setServiceForm((f) => ({ ...f, qualification: e.target.value }))}
                placeholder="e.g., MD, FAAP"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">Room / Desk</label>
              <input
                type="text"
                className="input-field"
                value={serviceForm.roomNumber}
                onChange={(e) => setServiceForm((f) => ({ ...f, roomNumber: e.target.value }))}
                placeholder="Room 102"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">
                Duration (min)
              </label>
              <input
                type="number"
                min="5"
                max="120"
                className="input-field"
                value={serviceForm.durationMinutes}
                onChange={(e) =>
                  setServiceForm((f) => ({ ...f, durationMinutes: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-800 mb-1.5">Fee (USD)</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={serviceForm.fee}
                onChange={(e) => setServiceForm((f) => ({ ...f, fee: e.target.value }))}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-800 cursor-pointer">
            <input
              type="checkbox"
              checked={serviceForm.available}
              onChange={(e) => setServiceForm((f) => ({ ...f, available: e.target.checked }))}
              className="w-4 h-4 accent-teal-600 rounded"
            />
            Currently available for booking
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setServiceModal({ open: false, editing: null })}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingService} className="btn-teal">
              {savingService ? 'Saving...' : serviceModal.editing ? 'Save Changes' : 'Add Service'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteService}
        title="Remove doctor or service?"
        message={`Remove "${deleteTarget?.name}" from your clinic offerings?`}
        confirmLabel="Remove"
        cancelLabel="Keep"
      />
    </div>
  );
};

export default AdminClinicPage;
