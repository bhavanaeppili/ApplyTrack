import { dataService } from '../services/dataService.js';
import { getTodayDateString } from '../data/seedData.js';
import { broadcastQueueState, computeClinicQueueSnapshot, syncDailyQueueRecord } from '../services/queueService.js';
import { getIsDemoMode } from '../config/db.js';

const resolveAdminClinicId = async (user) => {
  if (user.clinicId) return user.clinicId;
  const allClinics = await dataService.findClinics();
  const owned = allClinics.find((c) => c.adminId === user.id);
  return owned ? owned.id : null;
};

export const getDashboard = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({
        success: false,
        message: 'No clinic is assigned to this administrator account.',
      });
    }

    const snapshot = await computeClinicQueueSnapshot(clinicId);
    res.json({
      success: true,
      ...snapshot,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const getQueue = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }
    const snapshot = await computeClinicQueueSnapshot(clinicId);
    res.json({
      success: true,
      ...snapshot,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const callNextPatient = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }

    const clinic = await dataService.findClinicById(clinicId);
    if (clinic?.queuePaused) {
      return res.status(400).json({
        success: false,
        message: 'Queue is currently paused. Resume the queue before calling the next patient.',
      });
    }

    const today = getTodayDateString();
    const tokens = await dataService.findTokensByClinicAndDate(clinicId, today);

    // Pick earliest waiting token
    const nextWaiting = tokens.find((t) => t.status === 'waiting');
    if (!nextWaiting) {
      return res.status(400).json({
        success: false,
        message: 'No waiting patients remaining in the queue.',
      });
    }

    const nowIso = new Date().toISOString();
    const createdAtMs = new Date(nextWaiting.createdAt).getTime();
    const waitedMins = Math.max(1, Math.round((Date.now() - createdAtMs) / 60000));

    const updated = await dataService.updateToken(nextWaiting.id, {
      status: 'called',
      calledAt: nowIso,
      actualWaitMinutes: nextWaiting.actualWaitMinutes ?? waitedMins,
    });

    const snapshot = await broadcastQueueState(clinicId, {
      action: 'called',
      tokenNumber: updated.tokenNumber,
    });

    res.json({
      success: true,
      message: `Called token ${updated.tokenNumber} (${updated.patientName}).`,
      token: updated,
      ...snapshot,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const updateTokenStatus = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }

    const { status } = req.body;
    const allowed = ['waiting', 'called', 'serving', 'completed', 'skipped', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid token status.',
      });
    }

    const tok = await dataService.findTokenById(req.params.tokenId);
    if (!tok || tok.clinicId !== clinicId) {
      return res.status(404).json({
        success: false,
        message: 'Token not found in your clinic queue.',
      });
    }

    const nowIso = new Date().toISOString();
    const updates = { status };

    if (status === 'called') {
      updates.calledAt = nowIso;
    } else if (status === 'serving') {
      // Auto-complete any other currently serving token so only 1 patient is in active consultation per queue
      const todayTokens = await dataService.findTokensByClinicAndDate(clinicId, tok.queueDate);
      for (const other of todayTokens) {
        if (other.id !== tok.id && other.status === 'serving') {
          await dataService.updateToken(other.id, {
            status: 'completed',
            completedAt: nowIso,
          });
        }
      }
      updates.calledAt = tok.calledAt || nowIso;
      updates.servingStartedAt = nowIso;
      if (tok.actualWaitMinutes === null || tok.actualWaitMinutes === undefined) {
        const waited = Math.max(1, Math.round((Date.now() - new Date(tok.createdAt).getTime()) / 60000));
        updates.actualWaitMinutes = waited;
      }
    } else if (status === 'completed') {
      updates.completedAt = nowIso;
      if (tok.actualWaitMinutes === null || tok.actualWaitMinutes === undefined) {
        const waited = Math.max(1, Math.round((Date.now() - new Date(tok.createdAt).getTime()) / 60000));
        updates.actualWaitMinutes = waited;
      }
    } else if (status === 'skipped') {
      updates.skippedAt = nowIso;
    } else if (status === 'cancelled') {
      updates.cancelledAt = nowIso;
    }

    const updated = await dataService.updateToken(tok.id, updates);
    const snapshot = await broadcastQueueState(clinicId, {
      action: status,
      tokenNumber: updated.tokenNumber,
    });

    res.json({
      success: true,
      message: `Token ${updated.tokenNumber} marked as ${status}.`,
      token: updated,
      ...snapshot,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const togglePauseQueue = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }

    const { paused, reason = '' } = req.body;
    await dataService.updateClinic(clinicId, {
      queuePaused: Boolean(paused),
      pauseReason: paused ? reason.trim() || 'Temporarily paused by clinic administrator' : '',
    });

    const snapshot = await broadcastQueueState(clinicId, {
      action: paused ? 'paused' : 'resumed',
    });

    res.json({
      success: true,
      message: paused ? 'Queue has been paused.' : 'Queue has been resumed.',
      ...snapshot,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const updateClinicSettings = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }

    const {
      name,
      specialty,
      description,
      address,
      city,
      phone,
      email,
      operatingHours,
      avgConsultationMinutes,
      isAcceptingTokens,
    } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (specialty !== undefined) updates.specialty = specialty.trim();
    if (description !== undefined) updates.description = description.trim();
    if (address !== undefined) updates.address = address.trim();
    if (city !== undefined) updates.city = city.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (email !== undefined) updates.email = email.trim().toLowerCase();
    if (operatingHours !== undefined) updates.operatingHours = operatingHours;
    if (avgConsultationMinutes !== undefined) {
      updates.avgConsultationMinutes = Math.max(3, Math.min(120, Number(avgConsultationMinutes) || 12));
    }
    if (isAcceptingTokens !== undefined) updates.isAcceptingTokens = Boolean(isAcceptingTokens);

    await dataService.updateClinic(clinicId, updates);
    const snapshot = await broadcastQueueState(clinicId, { action: 'settings_updated' });

    res.json({
      success: true,
      message: 'Clinic settings updated successfully.',
      ...snapshot,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const addService = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }

    const { name, type = 'doctor', specialty = '', qualification = '', roomNumber = '', durationMinutes = 15, fee = 0, available = true } = req.body;
    const service = await dataService.createService({
      clinicId,
      name: name.trim(),
      type,
      specialty: specialty.trim(),
      qualification: qualification.trim(),
      roomNumber: roomNumber.trim(),
      durationMinutes: Number(durationMinutes) || 15,
      fee: Number(fee) || 0,
      available: Boolean(available),
    });

    const services = await dataService.findServicesByClinic(clinicId);
    res.status(201).json({
      success: true,
      message: `${service.name} added successfully.`,
      service,
      services,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const updateService = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }

    const updates = {};
    const fields = ['name', 'type', 'specialty', 'qualification', 'roomNumber', 'durationMinutes', 'fee', 'available'];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        updates[f] =
          f === 'durationMinutes' || f === 'fee'
            ? Number(req.body[f])
            : f === 'available'
            ? Boolean(req.body[f])
            : typeof req.body[f] === 'string'
            ? req.body[f].trim()
            : req.body[f];
      }
    }

    const service = await dataService.updateService(req.params.serviceId, clinicId, updates);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service or doctor not found.' });
    }

    const services = await dataService.findServicesByClinic(clinicId);
    res.json({
      success: true,
      message: 'Service updated successfully.',
      service,
      services,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }

    const removed = await dataService.deleteService(req.params.serviceId, clinicId);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Service or doctor not found.' });
    }

    const services = await dataService.findServicesByClinic(clinicId);
    res.json({
      success: true,
      message: 'Service removed successfully.',
      services,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const getAnalytics = async (req, res, next) => {
  try {
    const clinicId = await resolveAdminClinicId(req.user);
    if (!clinicId) {
      return res.status(404).json({ success: false, message: 'Assigned clinic not found.' });
    }

    const todaySnapshot = await syncDailyQueueRecord(clinicId);
    const records = await dataService.findQueueRecords(clinicId, 7);

    const dailyStats = records.map((r) => {
      const dt = new Date(`${r.date}T00:00:00`);
      const label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return {
        date: r.date,
        label,
        total: r.totalTokens,
        completed: r.completedCount,
        cancelled: r.cancelledCount,
        skipped: r.skippedCount,
        avgWaitMinutes: r.avgWaitMinutes,
      };
    });

    const totals = dailyStats.reduce(
      (acc, d) => ({
        totalTokens: acc.totalTokens + d.total,
        completed: acc.completed + d.completed,
        cancelled: acc.cancelled + d.cancelled,
        skipped: acc.skipped + d.skipped,
        waitSum: acc.waitSum + d.avgWaitMinutes,
      }),
      { totalTokens: 0, completed: 0, cancelled: 0, skipped: 0, waitSum: 0 }
    );

    const avgWaitOverall =
      dailyStats.length > 0 ? Math.round(totals.waitSum / dailyStats.length) : 0;

    // Service breakdown from today's tokens
    const serviceCounts = {};
    for (const tok of todaySnapshot.tokens) {
      const key = tok.serviceNameSnapshot || 'General';
      serviceCounts[key] = (serviceCounts[key] || 0) + 1;
    }
    const serviceBreakdown = Object.entries(serviceCounts).map(([name, count]) => ({
      name,
      count,
    }));

    // Use latest record hourly distribution (or combine for a smooth peak chart)
    const todayRec = records[records.length - 1];
    const hourlyMap = {};
    for (const rec of records) {
      for (const h of rec.hourlyDistribution || []) {
        hourlyMap[h.hour] = (hourlyMap[h.hour] || 0) + h.patients;
      }
    }
    const hourlyLoad = Object.entries(hourlyMap).map(([hour, total]) => ({
      hour,
      patients: Math.round(total / Math.max(1, records.length)),
    }));

    res.json({
      success: true,
      clinic: todaySnapshot.clinic,
      summary: {
        totalTokens: totals.totalTokens,
        completed: totals.completed,
        cancelled: totals.cancelled,
        skipped: totals.skipped,
        avgWaitMinutes: avgWaitOverall,
        completionRate:
          totals.totalTokens > 0
            ? Math.round((totals.completed / totals.totalTokens) * 100)
            : 100,
        todayStats: todaySnapshot.stats,
        peakHour: todayRec?.peakHour || '10:00 AM',
      },
      dailyStats,
      statusDistribution: [
        { name: 'Completed', value: totals.completed, color: '#0D9488' },
        { name: 'Cancelled', value: totals.cancelled, color: '#EF4444' },
        { name: 'Skipped', value: totals.skipped, color: '#F59E0B' },
      ],
      hourlyLoad,
      serviceBreakdown,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};
