import { dataService } from './dataService.js';
import { getTodayDateString } from '../data/seedData.js';
import { emitClinicQueueUpdate, emitTokenUpdate } from './socketService.js';

export const computeClinicQueueSnapshot = async (clinicId, date = getTodayDateString()) => {
  const clinic = await dataService.findClinicById(clinicId);
  if (!clinic) return null;

  const [tokens, services] = await Promise.all([
    dataService.findTokensByClinicAndDate(clinicId, date),
    dataService.findServicesByClinic(clinicId),
  ]);

  const serviceMap = Object.fromEntries(services.map((s) => [s.id, s]));

  const servingToken = tokens.find((t) => t.status === 'serving') || null;
  const calledTokens = tokens.filter((t) => t.status === 'called');
  const waitingTokens = tokens.filter((t) => t.status === 'waiting');
  const completedTokens = tokens.filter((t) => t.status === 'completed');
  const cancelledTokens = tokens.filter((t) => t.status === 'cancelled');
  const skippedTokens = tokens.filter((t) => t.status === 'skipped');

  // Active queue order: serving -> called -> waiting
  const activeOrdered = [...(servingToken ? [servingToken] : []), ...calledTokens, ...waitingTokens];
  const avgMinutes = clinic.avgConsultationMinutes || 12;

  const enrichedPositions = new Map();
  let aheadCounter = 0;

  for (const tok of activeOrdered) {
    if (tok.status === 'serving') {
      enrichedPositions.set(tok.id, { peopleAhead: 0, estimatedWaitMinutes: 0, positionInQueue: 0 });
      aheadCounter += 1;
    } else if (tok.status === 'called') {
      const wait = Math.max(0, Math.round(aheadCounter * avgMinutes * 0.5));
      enrichedPositions.set(tok.id, {
        peopleAhead: Math.max(0, aheadCounter - (servingToken ? 1 : 0)),
        estimatedWaitMinutes: servingToken ? Math.min(wait, Math.ceil(avgMinutes / 2)) : 0,
        positionInQueue: aheadCounter,
      });
      aheadCounter += 1;
    } else {
      const peopleAhead = aheadCounter;
      const estimatedWaitMinutes = peopleAhead * avgMinutes;
      enrichedPositions.set(tok.id, {
        peopleAhead,
        estimatedWaitMinutes,
        positionInQueue: aheadCounter + 1,
      });
      aheadCounter += 1;
    }
  }

  const enrichedTokens = tokens.map((tok) => {
    const pos = enrichedPositions.get(tok.id) || {
      peopleAhead: 0,
      estimatedWaitMinutes: 0,
      positionInQueue: null,
    };
    const svc = serviceMap[tok.serviceId];
    return {
      ...tok,
      peopleAhead: pos.peopleAhead,
      estimatedWaitMinutes: ['waiting', 'called'].includes(tok.status)
        ? pos.estimatedWaitMinutes
        : 0,
      positionInQueue: pos.positionInQueue,
      serviceDetails: svc
        ? {
            id: svc.id,
            name: svc.name,
            type: svc.type,
            specialty: svc.specialty,
            roomNumber: svc.roomNumber,
            durationMinutes: svc.durationMinutes,
            fee: svc.fee,
          }
        : null,
    };
  });

  // Calculate average actual wait time from completed/serving tokens with wait data
  const waitSamples = tokens
    .filter((t) => typeof t.actualWaitMinutes === 'number' && t.actualWaitMinutes >= 0)
    .map((t) => t.actualWaitMinutes);
  const avgWaitMinutes =
    waitSamples.length > 0
      ? Math.round(waitSamples.reduce((sum, v) => sum + v, 0) / waitSamples.length)
      : avgMinutes;

  const currentDisplayToken = servingToken || calledTokens[0] || null;

  const stats = {
    totalToday: tokens.length,
    waitingCount: waitingTokens.length + calledTokens.length,
    strictWaitingCount: waitingTokens.length,
    calledCount: calledTokens.length,
    servingCount: servingToken ? 1 : 0,
    completedCount: completedTokens.length,
    cancelledCount: cancelledTokens.length,
    skippedCount: skippedTokens.length,
    avgWaitMinutes,
    estimatedWaitForNewMinutes: aheadCounter * avgMinutes,
    nextSequencePreview: `${clinic.code}-${String((clinic.lastTokenSequence || 0) + 1).padStart(3, '0')}`,
  };

  return {
    clinic,
    services,
    queueDate: date,
    currentlyServingToken: currentDisplayToken ? currentDisplayToken.tokenNumber : null,
    servingToken: servingToken
      ? enrichedTokens.find((t) => t.id === servingToken.id)
      : null,
    calledTokens: enrichedTokens.filter((t) => t.status === 'called'),
    waitingTokens: enrichedTokens.filter((t) => t.status === 'waiting'),
    tokens: enrichedTokens,
    stats,
    updatedAt: new Date().toISOString(),
  };
};

export const syncDailyQueueRecord = async (clinicId, date = getTodayDateString()) => {
  const snapshot = await computeClinicQueueSnapshot(clinicId, date);
  if (!snapshot) return null;

  const hourBuckets = [
    '08 AM',
    '09 AM',
    '10 AM',
    '11 AM',
    '12 PM',
    '02 PM',
    '03 PM',
    '04 PM',
    '05 PM',
  ];
  const counts = Object.fromEntries(hourBuckets.map((h) => [h, 0]));
  for (const tok of snapshot.tokens) {
    const dt = new Date(tok.createdAt);
    const hr = dt.getHours();
    let label = '10 AM';
    if (hr <= 8) label = '08 AM';
    else if (hr === 9) label = '09 AM';
    else if (hr === 10) label = '10 AM';
    else if (hr === 11) label = '11 AM';
    else if (hr === 12 || hr === 13) label = '12 PM';
    else if (hr === 14) label = '02 PM';
    else if (hr === 15) label = '03 PM';
    else if (hr === 16) label = '04 PM';
    else label = '05 PM';
    counts[label] = (counts[label] || 0) + 1;
  }

  let peakHour = '10 AM';
  let peakVal = -1;
  for (const [h, v] of Object.entries(counts)) {
    if (v > peakVal) {
      peakVal = v;
      peakHour = h;
    }
  }

  await dataService.upsertQueueRecord(clinicId, date, {
    totalTokens: snapshot.stats.totalToday,
    completedCount: snapshot.stats.completedCount,
    cancelledCount: snapshot.stats.cancelledCount,
    skippedCount: snapshot.stats.skippedCount,
    avgWaitMinutes: snapshot.stats.avgWaitMinutes,
    peakHour: `${peakHour}:00`,
    hourlyDistribution: hourBuckets.map((hour) => ({ hour, patients: counts[hour] || 0 })),
  });

  return snapshot;
};

export const broadcastQueueState = async (clinicId, eventMeta = {}) => {
  const snapshot = await syncDailyQueueRecord(clinicId);
  if (!snapshot) return null;

  // Build safe public payload (omit private phone/notes for non-admin public broadcast)
  const publicTokens = snapshot.tokens.map((t) => ({
    id: t.id,
    tokenNumber: t.tokenNumber,
    sequenceNumber: t.sequenceNumber,
    status: t.status,
    serviceNameSnapshot: t.serviceNameSnapshot,
    peopleAhead: t.peopleAhead,
    estimatedWaitMinutes: t.estimatedWaitMinutes,
    positionInQueue: t.positionInQueue,
  }));

  emitClinicQueueUpdate(clinicId, {
    clinic: snapshot.clinic,
    queueDate: snapshot.queueDate,
    currentlyServingToken: snapshot.currentlyServingToken,
    stats: snapshot.stats,
    tokens: publicTokens,
    adminTokens: snapshot.tokens,
    eventMeta,
    updatedAt: snapshot.updatedAt,
  });

  // Notify every active/updated token room with its exact personalized position
  for (const tok of snapshot.tokens) {
    if (['waiting', 'called', 'serving', 'completed', 'cancelled', 'skipped'].includes(tok.status)) {
      emitTokenUpdate(tok.id, {
        token: tok,
        currentlyServingToken: snapshot.currentlyServingToken,
        queuePaused: snapshot.clinic.queuePaused,
        pauseReason: snapshot.clinic.pauseReason,
        waitingCount: snapshot.stats.waitingCount,
        avgConsultationMinutes: snapshot.clinic.avgConsultationMinutes,
        updatedAt: snapshot.updatedAt,
      });
    }
  }

  return snapshot;
};
