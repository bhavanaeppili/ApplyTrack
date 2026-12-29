import React, { useCallback, useEffect, useState } from 'react';
import { Building2, Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../services/api';
import { useSocket } from '../context/SocketContext';
import ClinicCard from '../components/clinic/ClinicCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const SPECIALTIES = [
  'All',
  'General Practice',
  'Dentistry',
  'Ophthalmology',
  'Cardiology',
];

export const ClinicsPage = () => {
  const { socket } = useSocket();
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('All');
  const [acceptingOnly, setAcceptingOnly] = useState(false);

  const fetchClinics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getClinics({
        search: search.trim(),
        specialty: specialty === 'All' ? '' : specialty,
        accepting: acceptingOnly ? 'true' : '',
      });
      setClinics(res.clinics || []);
    } catch (err) {
      setError(err.message || 'Failed to load clinics.');
    } finally {
      setLoading(false);
    }
  }, [search, specialty, acceptingOnly]);

  useEffect(() => {
    const timer = setTimeout(fetchClinics, 220);
    return () => clearTimeout(timer);
  }, [fetchClinics]);

  // Listen to real-time queue summary updates across all clinics
  useEffect(() => {
    if (!socket) return;
    const handleSummaryUpdate = (payload) => {
      setClinics((prev) =>
        prev.map((c) =>
          c.id === payload.clinicId
            ? {
                ...c,
                queuePaused: payload.queuePaused,
                isAcceptingTokens: payload.isAcceptingTokens,
                queueSummary: {
                  ...c.queueSummary,
                  currentlyServingToken: payload.currentlyServingToken,
                  waitingCount: payload.waitingCount,
                  estimatedWaitForNewMinutes: payload.estimatedWaitForNewMinutes,
                },
              }
            : c
        )
      );
    };
    socket.on('clinics:summaryUpdated', handleSummaryUpdate);
    return () => socket.off('clinics:summaryUpdated', handleSummaryUpdate);
  }, [socket]);

  const clearFilters = () => {
    setSearch('');
    setSpecialty('All');
    setAcceptingOnly(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
            Clinic Directory
          </span>
          <h1 className="text-3xl font-extrabold text-navy-900 mt-1">
            Find a clinic &amp; skip the line
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Live queue counts and estimated wait times refresh automatically.
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 rounded-xl px-4 py-2 self-start md:self-auto">
          Showing <strong className="text-navy-900">{clinics.length}</strong>{' '}
          {clinics.length === 1 ? 'clinic' : 'clinics'}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="card-surface p-4 sm:p-5 mb-8">
        <div className="flex flex-col lg:flex-row gap-3.5 items-stretch lg:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              className="input-field pl-10 pr-9"
              placeholder="Search clinics by name, city, address, or specialty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-800"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="bg-transparent text-sm font-medium text-navy-900 focus:outline-none cursor-pointer"
                aria-label="Filter by specialty"
              >
                {SPECIALTIES.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp === 'All' ? 'All Specialties' : sp}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setAcceptingOnly((a) => !a)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                acceptingOnly
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-white text-navy-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Accepting Tokens Only
            </button>

            {(search || specialty !== 'All' || acceptingOnly) && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-2.5 py-2"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <LoadingSpinner fullScreen label="Loading live clinics..." />
      ) : error ? (
        <EmptyState
          icon={Building2}
          title="Unable to load clinics"
          description={error}
          action={
            <button onClick={fetchClinics} className="btn-primary">
              Try Again
            </button>
          }
        />
      ) : clinics.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching clinics found"
          description="Try adjusting your search keywords or turning off the accepting-tokens filter."
          action={
            <button onClick={clearFilters} className="btn-secondary">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clinics.map((clinic) => (
            <ClinicCard key={clinic.id} clinic={clinic} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ClinicsPage;
