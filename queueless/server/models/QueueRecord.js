import mongoose from 'mongoose';

const queueRecordSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    totalTokens: {
      type: Number,
      default: 0,
    },
    completedCount: {
      type: Number,
      default: 0,
    },
    cancelledCount: {
      type: Number,
      default: 0,
    },
    skippedCount: {
      type: Number,
      default: 0,
    },
    avgWaitMinutes: {
      type: Number,
      default: 0,
    },
    peakHour: {
      type: String,
      default: '10:00 AM',
    },
    hourlyDistribution: [
      {
        hour: String,
        patients: Number,
      },
    ],
  },
  { timestamps: true }
);

queueRecordSchema.index({ clinicId: 1, date: 1 }, { unique: true });

export default mongoose.model('QueueRecord', queueRecordSchema);
