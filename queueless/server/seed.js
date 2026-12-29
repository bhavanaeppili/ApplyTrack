import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './models/User.js';
import Clinic from './models/Clinic.js';
import Service from './models/Service.js';
import Token from './models/Token.js';
import QueueRecord from './models/QueueRecord.js';
import { buildSeedData } from './data/seedData.js';

dotenv.config();

const runSeed = async () => {
  const mongoUri = (process.env.MONGODB_URI || '').trim();
  if (!mongoUri) {
    console.error('❌ Please set MONGODB_URI in server/.env before running the seed script.');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('✅ Connected to MongoDB. Seeding realistic QueueLess demo data...');

  await Promise.all([
    User.deleteMany({}),
    Clinic.deleteMany({}),
    Service.deleteMany({}),
    Token.deleteMany({}),
    QueueRecord.deleteMany({}),
  ]);

  const raw = buildSeedData();

  // Map string seed IDs to real MongoDB ObjectIds
  const userIdMap = new Map();
  const clinicIdMap = new Map();
  const serviceIdMap = new Map();

  for (const u of raw.users) {
    userIdMap.set(u.id, new mongoose.Types.ObjectId());
  }
  for (const c of raw.clinics) {
    clinicIdMap.set(c.id, new mongoose.Types.ObjectId());
  }
  for (const s of raw.services) {
    serviceIdMap.set(s.id, new mongoose.Types.ObjectId());
  }

  // Use insertMany directly so pre-hashed passwords remain intact without double-hashing
  await User.insertMany(
    raw.users.map((u) => ({
      _id: userIdMap.get(u.id),
      name: u.name,
      email: u.email,
      password: u.password,
      phone: u.phone,
      role: u.role,
      clinicId: u.clinicId ? clinicIdMap.get(u.clinicId) : null,
      age: u.age,
      gender: u.gender,
    }))
  );

  await Clinic.insertMany(
    raw.clinics.map((c) => ({
      _id: clinicIdMap.get(c.id),
      name: c.name,
      code: c.code,
      specialty: c.specialty,
      description: c.description,
      address: c.address,
      city: c.city,
      phone: c.phone,
      email: c.email,
      operatingHours: c.operatingHours,
      avgConsultationMinutes: c.avgConsultationMinutes,
      isAcceptingTokens: c.isAcceptingTokens,
      queuePaused: c.queuePaused,
      pauseReason: c.pauseReason,
      rating: c.rating,
      totalReviews: c.totalReviews,
      imageAccent: c.imageAccent,
      adminId: c.adminId ? userIdMap.get(c.adminId) : null,
      lastTokenSequence: c.lastTokenSequence,
      lastSequenceDate: c.lastSequenceDate,
    }))
  );

  await Service.insertMany(
    raw.services.map((s) => ({
      _id: serviceIdMap.get(s.id),
      clinicId: clinicIdMap.get(s.clinicId),
      name: s.name,
      type: s.type,
      specialty: s.specialty,
      qualification: s.qualification,
      roomNumber: s.roomNumber,
      durationMinutes: s.durationMinutes,
      fee: s.fee,
      available: s.available,
    }))
  );

  await Token.insertMany(
    raw.tokens.map((t) => ({
      clinicId: clinicIdMap.get(t.clinicId),
      serviceId: serviceIdMap.get(t.serviceId),
      patientId: userIdMap.get(t.patientId),
      tokenNumber: t.tokenNumber,
      sequenceNumber: t.sequenceNumber,
      queueDate: t.queueDate,
      patientName: t.patientName,
      patientPhone: t.patientPhone,
      patientAge: t.patientAge,
      patientGender: t.patientGender,
      notes: t.notes,
      status: t.status,
      serviceNameSnapshot: t.serviceNameSnapshot,
      clinicNameSnapshot: t.clinicNameSnapshot,
      estimatedWaitMinutes: t.estimatedWaitMinutes,
      actualWaitMinutes: t.actualWaitMinutes,
      calledAt: t.calledAt ? new Date(t.calledAt) : null,
      servingStartedAt: t.servingStartedAt ? new Date(t.servingStartedAt) : null,
      completedAt: t.completedAt ? new Date(t.completedAt) : null,
      cancelledAt: t.cancelledAt ? new Date(t.cancelledAt) : null,
      skippedAt: t.skippedAt ? new Date(t.skippedAt) : null,
      createdAt: new Date(t.createdAt),
    }))
  );

  await QueueRecord.insertMany(
    raw.queueRecords.map((r) => ({
      clinicId: clinicIdMap.get(r.clinicId),
      date: r.date,
      totalTokens: r.totalTokens,
      completedCount: r.completedCount,
      cancelledCount: r.cancelledCount,
      skippedCount: r.skippedCount,
      avgWaitMinutes: r.avgWaitMinutes,
      peakHour: r.peakHour,
      hourlyDistribution: r.hourlyDistribution,
    }))
  );

  console.log('🎉 MongoDB seed complete!');
  console.log('   Demo Patient: patient@queueless.demo / Patient@123');
  console.log('   Demo Admin:   admin@queueless.demo   / Admin@123');
  await mongoose.disconnect();
};

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
