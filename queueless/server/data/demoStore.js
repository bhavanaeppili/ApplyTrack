import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { buildSeedData, getTodayDateString } from './seedData.js';

const genId = (prefix) => `${prefix}_${crypto.randomBytes(6).toString('hex')}`;

class DemoStore {
  constructor() {
    this.reset();
  }

  reset() {
    const seed = buildSeedData();
    this.users = seed.users;
    this.clinics = seed.clinics;
    this.services = seed.services;
    this.tokens = seed.tokens;
    this.queueRecords = seed.queueRecords;
  }

  // --- Users ---
  sanitizeUser(user) {
    if (!user) return null;
    const { password, ...safe } = user;
    return { ...safe };
  }

  async findUserByEmail(email) {
    const target = String(email || '').toLowerCase().trim();
    return this.users.find((u) => u.email.toLowerCase() === target) || null;
  }

  async findUserById(id) {
    return this.users.find((u) => u.id === id) || null;
  }

  async createUser({ name, email, password, phone = '', role = 'patient', clinicId = null, age = null, gender = '' }) {
    const hash = await bcrypt.hash(password, 10);
    const user = {
      id: genId('user'),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hash,
      phone: phone.trim(),
      role,
      clinicId,
      age,
      gender,
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    return this.sanitizeUser(user);
  }

  async updateUser(id, updates) {
    const idx = this.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    this.users[idx] = { ...this.users[idx], ...updates };
    return this.sanitizeUser(this.users[idx]);
  }

  // --- Clinics ---
  async findClinics({ search = '', city = '', specialty = '', acceptingOnly = false } = {}) {
    return this.clinics.filter((c) => {
      if (acceptingOnly && !c.isAcceptingTokens) return false;
      if (city && !c.city.toLowerCase().includes(city.toLowerCase())) return false;
      if (specialty && specialty !== 'All' && !c.specialty.toLowerCase().includes(specialty.toLowerCase())) {
        return false;
      }
      if (search) {
        const q = search.toLowerCase();
        const hit =
          c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.address.toLowerCase().includes(q) ||
          c.specialty.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }

  async findClinicById(id) {
    return this.clinics.find((c) => c.id === id) || null;
  }

  async createClinic(data) {
    const clinic = {
      id: genId('clinic'),
      lastTokenSequence: 0,
      lastSequenceDate: getTodayDateString(),
      rating: 4.9,
      totalReviews: 1,
      queuePaused: false,
      pauseReason: '',
      isAcceptingTokens: true,
      imageAccent: 'teal',
      createdAt: new Date().toISOString(),
      ...data,
    };
    this.clinics.push(clinic);
    return { ...clinic };
  }

  async updateClinic(id, updates) {
    const idx = this.clinics.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    this.clinics[idx] = {
      ...this.clinics[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return { ...this.clinics[idx] };
  }

  async nextTokenSequence(clinicId, queueDate) {
    const idx = this.clinics.findIndex((c) => c.id === clinicId);
    if (idx === -1) throw new Error('Clinic not found');
    const clinic = this.clinics[idx];
    if (clinic.lastSequenceDate !== queueDate) {
      clinic.lastSequenceDate = queueDate;
      clinic.lastTokenSequence = 1;
    } else {
      clinic.lastTokenSequence += 1;
    }
    const seq = clinic.lastTokenSequence;
    return {
      sequenceNumber: seq,
      tokenNumber: `${clinic.code}-${String(seq).padStart(3, '0')}`,
      clinic: { ...clinic },
    };
  }

  // --- Services / Doctors ---
  async findServicesByClinic(clinicId) {
    return this.services.filter((s) => s.clinicId === clinicId);
  }

  async findServiceById(id) {
    return this.services.find((s) => s.id === id) || null;
  }

  async createService(data) {
    const srv = {
      id: genId('srv'),
      available: true,
      createdAt: new Date().toISOString(),
      ...data,
    };
    this.services.push(srv);
    return { ...srv };
  }

  async updateService(id, clinicId, updates) {
    const idx = this.services.findIndex((s) => s.id === id && s.clinicId === clinicId);
    if (idx === -1) return null;
    this.services[idx] = { ...this.services[idx], ...updates, updatedAt: new Date().toISOString() };
    return { ...this.services[idx] };
  }

  async deleteService(id, clinicId) {
    const idx = this.services.findIndex((s) => s.id === id && s.clinicId === clinicId);
    if (idx === -1) return null;
    const [removed] = this.services.splice(idx, 1);
    return removed;
  }

  // --- Tokens ---
  async findTokensByClinicAndDate(clinicId, queueDate) {
    return this.tokens
      .filter((t) => t.clinicId === clinicId && t.queueDate === queueDate)
      .sort((a, b) => a.sequenceNumber - b.sequenceNumber)
      .map((t) => ({ ...t }));
  }

  async findTokensByPatient(patientId) {
    return this.tokens
      .filter((t) => t.patientId === patientId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((t) => ({ ...t }));
  }

  async findActiveTokenForPatientAndClinic(patientId, clinicId, queueDate) {
    return (
      this.tokens.find(
        (t) =>
          t.patientId === patientId &&
          t.clinicId === clinicId &&
          t.queueDate === queueDate &&
          ['waiting', 'called', 'serving'].includes(t.status)
      ) || null
    );
  }

  async findTokenById(id) {
    const t = this.tokens.find((tok) => tok.id === id);
    return t ? { ...t } : null;
  }

  async createToken(data) {
    const now = new Date().toISOString();
    const token = {
      id: genId('tok'),
      calledAt: null,
      servingStartedAt: null,
      completedAt: null,
      cancelledAt: null,
      skippedAt: null,
      actualWaitMinutes: null,
      estimatedWaitMinutes: 0,
      createdAt: now,
      updatedAt: now,
      ...data,
    };
    this.tokens.push(token);
    return { ...token };
  }

  async updateToken(id, updates) {
    const idx = this.tokens.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    this.tokens[idx] = {
      ...this.tokens[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    return { ...this.tokens[idx] };
  }

  // --- Queue Records / Analytics ---
  async findQueueRecords(clinicId, limit = 7) {
    return this.queueRecords
      .filter((r) => r.clinicId === clinicId)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-limit)
      .map((r) => ({ ...r }));
  }

  async upsertQueueRecord(clinicId, date, data) {
    const idx = this.queueRecords.findIndex((r) => r.clinicId === clinicId && r.date === date);
    if (idx === -1) {
      const rec = { id: genId('qrec'), clinicId, date, ...data };
      this.queueRecords.push(rec);
      return { ...rec };
    }
    this.queueRecords[idx] = { ...this.queueRecords[idx], ...data };
    return { ...this.queueRecords[idx] };
  }
}

export const demoStore = new DemoStore();
