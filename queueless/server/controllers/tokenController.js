import { dataService } from '../services/dataService.js';
import { getTodayDateString } from '../data/seedData.js';
import { broadcastQueueState, computeClinicQueueSnapshot } from '../services/queueService.js';
import { getIsDemoMode } from '../config/db.js';

export const bookToken = async (req, res, next) => {
  try {
    const {
      clinicId,
      serviceId,
      patientName,
      patientPhone,
      patientAge = null,
      patientGender = '',
      notes = '',
    } = req.body;

    const clinic = await dataService.findClinicById(clinicId);
    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: 'Selected clinic was not found.',
      });
    }

    if (!clinic.isAcceptingTokens) {
      return res.status(400).json({
        success: false,
        message: 'This clinic is currently not accepting new digital tokens.',
      });
    }

    const service = await dataService.findServiceById(serviceId);
    if (!service || service.clinicId !== clinicId) {
      return res.status(400).json({
        success: false,
        message: 'Selected service or doctor does not belong to this clinic.',
      });
    }

    if (!service.available) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor or service is currently unavailable.',
      });
    }

    const today = getTodayDateString();

    // Prevent duplicate active bookings for the same patient and clinic today
    const existingActive = await dataService.findActiveTokenForPatientAndClinic(
      req.user.id,
      clinicId,
      today
    );
    if (existingActive) {
      return res.status(409).json({
        success: false,
        message: `You already have an active token (${existingActive.tokenNumber}) at ${clinic.name}. Please track or cancel it before booking another.`,
        existingTokenId: existingActive.id,
      });
    }

    const { sequenceNumber, tokenNumber } = await dataService.nextTokenSequence(clinicId, today);

    const parsedAge =
      patientAge === '' || patientAge === null || patientAge === undefined
        ? null
        : Number(patientAge);

    const created = await dataService.createToken({
      clinicId,
      serviceId,
      patientId: req.user.id,
      tokenNumber,
      sequenceNumber,
      queueDate: today,
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      patientAge: Number.isFinite(parsedAge) ? parsedAge : null,
      patientGender,
      notes: notes.trim(),
      status: 'waiting',
      serviceNameSnapshot: service.name,
      clinicNameSnapshot: clinic.name,
    });

    const snapshot = await broadcastQueueState(clinicId, {
      action: 'booked',
      tokenNumber: created.tokenNumber,
    });

    const enrichedToken = snapshot?.tokens.find((t) => t.id === created.id) || created;

    res.status(201).json({
      success: true,
      message: `Digital token ${created.tokenNumber} booked successfully.`,
      token: enrichedToken,
      clinic: snapshot?.clinic || clinic,
      currentlyServingToken: snapshot?.currentlyServingToken || null,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const tokens = await dataService.findTokensByPatient(req.user.id);
    const clinicCache = new Map();

    const enriched = await Promise.all(
      tokens.map(async (tok) => {
        if (!clinicCache.has(tok.clinicId)) {
          const snap = await computeClinicQueueSnapshot(tok.clinicId, tok.queueDate);
          clinicCache.set(tok.clinicId, snap);
        }
        const snap = clinicCache.get(tok.clinicId);
        const liveTok = snap?.tokens.find((t) => t.id === tok.id);
        return {
          ...tok,
          peopleAhead: liveTok?.peopleAhead ?? 0,
          estimatedWaitMinutes: liveTok?.estimatedWaitMinutes ?? 0,
          positionInQueue: liveTok?.positionInQueue ?? null,
          currentlyServingToken: snap?.currentlyServingToken || null,
          queuePaused: snap?.clinic?.queuePaused || false,
          clinicCity: snap?.clinic?.city || '',
          clinicAddress: snap?.clinic?.address || '',
        };
      })
    );

    res.json({
      success: true,
      tokens: enriched,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const getTokenById = async (req, res, next) => {
  try {
    const tok = await dataService.findTokenById(req.params.id);
    if (!tok) {
      return res.status(404).json({
        success: false,
        message: 'Token not found.',
      });
    }

    const isOwner = tok.patientId === req.user.id;
    const isClinicAdmin = req.user.role === 'admin' && req.user.clinicId === tok.clinicId;

    if (!isOwner && !isClinicAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this token.',
      });
    }

    const snapshot = await computeClinicQueueSnapshot(tok.clinicId, tok.queueDate);
    const enrichedToken = snapshot?.tokens.find((t) => t.id === tok.id) || tok;

    res.json({
      success: true,
      token: enrichedToken,
      clinic: snapshot?.clinic || null,
      currentlyServingToken: snapshot?.currentlyServingToken || null,
      waitingCount: snapshot?.stats?.waitingCount ?? 0,
      queuePaused: snapshot?.clinic?.queuePaused ?? false,
      pauseReason: snapshot?.clinic?.pauseReason ?? '',
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const cancelToken = async (req, res, next) => {
  try {
    const tok = await dataService.findTokenById(req.params.id);
    if (!tok) {
      return res.status(404).json({
        success: false,
        message: 'Token not found.',
      });
    }

    const isOwner = tok.patientId === req.user.id;
    const isClinicAdmin = req.user.role === 'admin' && req.user.clinicId === tok.clinicId;
    if (!isOwner && !isClinicAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own tokens.',
      });
    }

    if (!['waiting', 'called'].includes(tok.status)) {
      return res.status(400).json({
        success: false,
        message: `Tokens with status "${tok.status}" cannot be cancelled.`,
      });
    }

    const updated = await dataService.updateToken(tok.id, {
      status: 'cancelled',
      cancelledAt: new Date().toISOString(),
      estimatedWaitMinutes: 0,
    });

    await broadcastQueueState(tok.clinicId, {
      action: 'cancelled',
      tokenNumber: tok.tokenNumber,
    });

    res.json({
      success: true,
      message: `Token ${tok.tokenNumber} has been cancelled.`,
      token: updated,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};
