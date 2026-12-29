import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, PauseCircle, Star, Users } from 'lucide-react';
import { formatTime24To12, formatWaitTime, getClinicAccentClasses } from '../../utils/formatters';

export const ClinicCard = ({ clinic }) => {
  const accent = getClinicAccentClasses(clinic.imageAccent);
  const wait = clinic.queueSummary?.estimatedWaitForNewMinutes ?? 0;
  const waitingCount = clinic.queueSummary?.waitingCount ?? 0;
  const serving = clinic.queueSummary?.currentlyServingToken;

  return (
    <div className="card-surface card-hover overflow-hidden flex flex-col">
      {/* Header Band */}
      <div className={`bg-gradient-to-br ${accent} p-5 relative`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 text-white backdrop-blur-sm border border-white/20">
              {clinic.specialty}
            </span>
            <h3 className="text-lg font-bold text-white mt-2.5 leading-snug">
              {clinic.name}
            </h3>
            <p className="text-xs text-white/80 flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              {clinic.city} &bull; {clinic.address}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/15 text-white text-xs font-bold shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
            {clinic.rating?.toFixed(1) || '4.8'}
          </span>
        </div>

        {/* Status Pill */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {clinic.queuePaused ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400 text-navy-950 text-[11px] font-bold">
              <PauseCircle className="w-3.5 h-3.5" />
              Queue Paused
            </span>
          ) : clinic.isAcceptingTokens ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400/25 text-emerald-100 border border-emerald-300/40 text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
              Accepting Tokens
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/25 text-rose-100 border border-rose-300/40 text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-300" />
              Not Accepting Tokens
            </span>
          )}
          <span className="text-[11px] font-medium text-white/80">
            {formatTime24To12(clinic.operatingHours?.open)} – {formatTime24To12(clinic.operatingHours?.close)}
          </span>
        </div>
      </div>

      {/* Live Queue Stats */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="grid grid-cols-3 gap-2.5 mb-4">
          <div className="rounded-xl bg-slate-50 p-2.5 text-center border border-slate-100">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
              Serving
            </p>
            <p className="text-sm font-extrabold text-teal-700 mt-0.5">
              {serving || '—'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5 text-center border border-slate-100">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center justify-center gap-1">
              <Users className="w-3 h-3" /> In Queue
            </p>
            <p className="text-sm font-extrabold text-navy-900 mt-0.5">
              {waitingCount}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5 text-center border border-slate-100">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3" /> Est. Wait
            </p>
            <p className="text-sm font-extrabold text-navy-900 mt-0.5">
              {waitingCount === 0 ? '0 min' : formatWaitTime(wait)}
            </p>
          </div>
        </div>

        {/* Services Preview */}
        {clinic.servicesPreview?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {clinic.servicesPreview.map((s) => (
              <span
                key={s.id}
                className="px-2.5 py-1 rounded-lg bg-teal-50/70 text-teal-800 text-[11px] font-medium border border-teal-100"
              >
                {s.name}
              </span>
            ))}
            {clinic.servicesCount > 3 && (
              <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-500 text-[11px] font-medium">
                +{clinic.servicesCount - 3} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Avg. <strong className="text-navy-900">{clinic.avgConsultationMinutes} min</strong> / visit
          </span>
          <Link
            to={`/clinics/${clinic.id}`}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              clinic.isAcceptingTokens
                ? 'bg-navy-900 text-white hover:bg-teal-600'
                : 'bg-slate-100 text-navy-700 hover:bg-slate-200'
            }`}
          >
            {clinic.isAcceptingTokens ? 'View & Book' : 'View Details'}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ClinicCard;
