import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Service or doctor name is required'],
      trim: true,
      maxlength: 120,
    },
    type: {
      type: String,
      enum: ['doctor', 'service'],
      default: 'doctor',
    },
    specialty: {
      type: String,
      trim: true,
      default: 'General Consultation',
    },
    qualification: {
      type: String,
      trim: true,
      default: '',
    },
    roomNumber: {
      type: String,
      trim: true,
      default: '',
    },
    durationMinutes: {
      type: Number,
      default: 15,
      min: 5,
      max: 120,
    },
    fee: {
      type: Number,
      default: 0,
      min: 0,
    },
    available: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);
