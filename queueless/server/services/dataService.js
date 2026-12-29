import mongoose from 'mongoose';
import { getIsDemoMode } from '../config/db.js';
import { demoStore } from '../data/demoStore.js';
import User from '../models/User.js';
import Clinic from '../models/Clinic.js';
import Service from '../models/Service.js';
import Token from '../models/Token.js';
import QueueRecord from '../models/QueueRecord.js';

const normalizeDoc = (doc) => {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (obj._id) {
    obj.id = obj._id.toString();
    delete obj._id;
  }
  delete obj.__v;
  if (obj.clinicId && typeof obj.clinicId !== 'string') obj.clinicId = obj.clinicId.toString();
  if (obj.serviceId && typeof obj.serviceId !== 'string') obj.serviceId = obj.serviceId.toString();
  if (obj.patientId && typeof obj.patientId !== 'string') obj.patientId = obj.patientId.toString();
  if (obj.adminId && typeof obj.adminId !== 'string') obj.adminId = obj.adminId.toString();
  return obj;
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const dataService = {
  // --- Users ---
  async findUserByEmail(email, includePassword = false) {
    if (getIsDemoMode()) {
      const user = await demoStore.findUserByEmail(email);
      if (!user) return null;
      return includePassword ? { ...user } : demoStore.sanitizeUser(user);
    }
    const query = User.findOne({ email: String(email).toLowerCase().trim() });
    if (includePassword) query.select('+password');
    const doc = await query;
    return normalizeDoc(doc);
  },

  async findUserById(id, includePassword = false) {
    if (getIsDemoMode()) {
      const user = await demoStore.findUserById(id);
      if (!user) return null;
      return includePassword ? { ...user } : demoStore.sanitizeUser(user);
    }
    if (!isValidObjectId(id)) return null;
    const query = User.findById(id);
    if (includePassword) query.select('+password');
    const doc = await query;
    return normalizeDoc(doc);
  },

  async createUser(payload) {
    if (getIsDemoMode()) {
      return demoStore.createUser(payload);
    }
    const doc = await User.create(payload);
    return doc.toSafeJSON();
  },

  async updateUser(id, updates) {
    if (getIsDemoMode()) {
      return demoStore.updateUser(id, updates);
    }
    if (!isValidObjectId(id)) return null;
    const doc = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    return doc ? doc.toSafeJSON() : null;
  },

  // --- Clinics ---
  async findClinics(filters = {}) {
    if (getIsDemoMode()) {
      return demoStore.findClinics(filters);
    }
    const query = {};
    if (filters.acceptingOnly) query.isAcceptingTokens = true;
    if (filters.city) query.city = { $regex: filters.city, $options: 'i' };
    if (filters.specialty && filters.specialty !== 'All') {
      query.specialty = { $regex: filters.specialty, $options: 'i' };
    }
    if (filters.search) {
      const rx = new RegExp(filters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: rx }, { city: rx }, { address: rx }, { specialty: rx }, { description: rx }];
    }
    const docs = await Clinic.find(query).sort({ name: 1 });
    return docs.map(normalizeDoc);
  },

  async findClinicById(id) {
    if (getIsDemoMode()) {
      return demoStore.findClinicById(id);
    }
    if (!isValidObjectId(id)) return null;
    const doc = await Clinic.findById(id);
    return normalizeDoc(doc);
  },

  async createClinic(data) {
    if (getIsDemoMode()) {
      return demoStore.createClinic(data);
    }
    const doc = await Clinic.create(data);
    return normalizeDoc(doc);
  },

  async updateClinic(id, updates) {
    if (getIsDemoMode()) {
      return demoStore.updateClinic(id, updates);
    }
    if (!isValidObjectId(id)) return null;
    const doc = await Clinic.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    return normalizeDoc(doc);
  },

  async nextTokenSequence(clinicId, queueDate) {
    if (getIsDemoMode()) {
      return demoStore.nextTokenSequence(clinicId, queueDate);
    }
    // Atomic increment using date rollover check
    const existing = await Clinic.findById(clinicId);
    if (!existing) throw new Error('Clinic not found');

    let updated;
    if (existing.lastSequenceDate !== queueDate) {
      updated = await Clinic.findOneAndUpdate(
        { _id: clinicId },
        { $set: { lastSequenceDate: queueDate, lastTokenSequence: 1 } },
        { new: true }
      );
    } else {
      updated = await Clinic.findOneAndUpdate(
        { _id: clinicId },
        { $inc: { lastTokenSequence: 1 } },
        { new: true }
      );
    }

    const seq = updated.lastTokenSequence;
    return {
      sequenceNumber: seq,
      tokenNumber: `${updated.code}-${String(seq).padStart(3, '0')}`,
      clinic: normalizeDoc(updated),
    };
  },

  // --- Services / Doctors ---
  async findServicesByClinic(clinicId) {
    if (getIsDemoMode()) {
      return demoStore.findServicesByClinic(clinicId);
    }
    if (!isValidObjectId(clinicId)) return [];
    const docs = await Service.find({ clinicId }).sort({ type: 1, name: 1 });
    return docs.map(normalizeDoc);
  },

  async findServiceById(id) {
    if (getIsDemoMode()) {
      return demoStore.findServiceById(id);
    }
    if (!isValidObjectId(id)) return null;
    const doc = await Service.findById(id);
    return normalizeDoc(doc);
  },

  async createService(data) {
    if (getIsDemoMode()) {
      return demoStore.createService(data);
    }
    const doc = await Service.create(data);
    return normalizeDoc(doc);
  },

  async updateService(id, clinicId, updates) {
    if (getIsDemoMode()) {
      return demoStore.updateService(id, clinicId, updates);
    }
    if (!isValidObjectId(id) || !isValidObjectId(clinicId)) return null;
    const doc = await Service.findOneAndUpdate({ _id: id, clinicId }, updates, {
      new: true,
      runValidators: true,
    });
    return normalizeDoc(doc);
  },

  async deleteService(id, clinicId) {
    if (getIsDemoMode()) {
      return demoStore.deleteService(id, clinicId);
    }
    if (!isValidObjectId(id) || !isValidObjectId(clinicId)) return null;
    const doc = await Service.findOneAndDelete({ _id: id, clinicId });
    return normalizeDoc(doc);
  },

  // --- Tokens ---
  async findTokensByClinicAndDate(clinicId, queueDate) {
    if (getIsDemoMode()) {
      return demoStore.findTokensByClinicAndDate(clinicId, queueDate);
    }
    if (!isValidObjectId(clinicId)) return [];
    const docs = await Token.find({ clinicId, queueDate }).sort({ sequenceNumber: 1 });
    return docs.map(normalizeDoc);
  },

  async findTokensByPatient(patientId) {
    if (getIsDemoMode()) {
      return demoStore.findTokensByPatient(patientId);
    }
    if (!isValidObjectId(patientId)) return [];
    const docs = await Token.find({ patientId }).sort({ createdAt: -1 });
    return docs.map(normalizeDoc);
  },

  async findActiveTokenForPatientAndClinic(patientId, clinicId, queueDate) {
    if (getIsDemoMode()) {
      return demoStore.findActiveTokenForPatientAndClinic(patientId, clinicId, queueDate);
    }
    if (!isValidObjectId(patientId) || !isValidObjectId(clinicId)) return null;
    const doc = await Token.findOne({
      patientId,
      clinicId,
      queueDate,
      status: { $in: ['waiting', 'called', 'serving'] },
    });
    return normalizeDoc(doc);
  },

  async findTokenById(id) {
    if (getIsDemoMode()) {
      return demoStore.findTokenById(id);
    }
    if (!isValidObjectId(id)) return null;
    const doc = await Token.findById(id);
    return normalizeDoc(doc);
  },

  async createToken(data) {
    if (getIsDemoMode()) {
      return demoStore.createToken(data);
    }
    const doc = await Token.create(data);
    return normalizeDoc(doc);
  },

  async updateToken(id, updates) {
    if (getIsDemoMode()) {
      return demoStore.updateToken(id, updates);
    }
    if (!isValidObjectId(id)) return null;
    const doc = await Token.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    return normalizeDoc(doc);
  },

  // --- Queue Records / Analytics ---
  async findQueueRecords(clinicId, limit = 7) {
    if (getIsDemoMode()) {
      return demoStore.findQueueRecords(clinicId, limit);
    }
    if (!isValidObjectId(clinicId)) return [];
    const docs = await QueueRecord.find({ clinicId }).sort({ date: 1 }).limit(limit);
    return docs.map(normalizeDoc);
  },

  async upsertQueueRecord(clinicId, date, data) {
    if (getIsDemoMode()) {
      return demoStore.upsertQueueRecord(clinicId, date, data);
    }
    const doc = await QueueRecord.findOneAndUpdate(
      { clinicId, date },
      { $set: { clinicId, date, ...data } },
      { new: true, upsert: true }
    );
    return normalizeDoc(doc);
  },
};
