import { dataService } from '../services/dataService.js';
import { computeClinicQueueSnapshot } from '../services/queueService.js';
import { getIsDemoMode } from '../config/db.js';

export const getClinics = async (req, res, next) => {
  try {
    const { search = '', city = '', specialty = '', accepting = '' } = req.query;
    const acceptingOnly = accepting === 'true';

    const clinics = await dataService.findClinics({ search, city, specialty, acceptingOnly });

    const enriched = await Promise.all(
      clinics.map(async (clinic) => {
        const snapshot = await computeClinicQueueSnapshot(clinic.id);
        return {
          ...clinic,
          servicesCount: snapshot.services.length,
          servicesPreview: snapshot.services.slice(0, 3).map((s) => ({
            id: s.id,
            name: s.name,
            type: s.type,
            specialty: s.specialty,
            available: s.available,
          })),
          queueSummary: {
            currentlyServingToken: snapshot.currentlyServingToken,
            waitingCount: snapshot.stats.waitingCount,
            estimatedWaitForNewMinutes: snapshot.stats.estimatedWaitForNewMinutes,
            completedToday: snapshot.stats.completedCount,
          },
        };
      })
    );

    res.json({
      success: true,
      clinics: enriched,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const getClinicById = async (req, res, next) => {
  try {
    const snapshot = await computeClinicQueueSnapshot(req.params.id);
    if (!snapshot) {
      return res.status(404).json({
        success: false,
        message: 'Clinic not found.',
      });
    }

    // Only expose non-PII queue fields publicly
    const publicQueue = snapshot.tokens
      .filter((t) => ['serving', 'called', 'waiting'].includes(t.status))
      .map((t) => ({
        id: t.id,
        tokenNumber: t.tokenNumber,
        sequenceNumber: t.sequenceNumber,
        status: t.status,
        serviceNameSnapshot: t.serviceNameSnapshot,
        peopleAhead: t.peopleAhead,
        estimatedWaitMinutes: t.estimatedWaitMinutes,
      }));

    res.json({
      success: true,
      clinic: snapshot.clinic,
      services: snapshot.services,
      currentlyServingToken: snapshot.currentlyServingToken,
      stats: snapshot.stats,
      activeQueue: publicQueue,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};
