import mongoose from 'mongoose';

const tokenSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tokenNumber: {
      type: String,
      required: true,
      trim: true,
    },
    sequenceNumber: {
      type: Number,
      required: true,
    },
    queueDate: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    patientName: {
      type: String,
      required: true,
      trim: true,
    },
    patientPhone: {
      type: String,
      required: true,
      trim: true,
    },
    patientAge: {
      type: Number,
      min: 0,
      max: 120,
      default: null,
    },
    patientGender: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    status: {
      type: String,
      enum: ['waiting', 'called', 'serving', 'completed', 'skipped', 'cancelled'],
      default: 'waiting',
      index: true,
    },
    serviceNameSnapshot: {
      type: String,
      default: '',
    },
    clinicNameSnapshot: {
      type: String,
      default: '',
    },
    estimatedWaitMinutes: {
      type: Number,
      default: 0,
    },
    actualWaitMinutes: {
      type: Number,
      default: null,
    },
    calledAt: {
      type: Date,
      default: null,
    },
    servingStartedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    skippedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

tokenSchema.index({ clinicId: 1, queueDate: 1, sequenceNumber: 1 });
tokenSchema.index({ patientId: 1, clinicId: 1, status: 1 });

export default mongoose.model('Token', tokenSchema);
