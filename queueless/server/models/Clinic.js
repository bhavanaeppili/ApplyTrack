import mongoose from 'mongoose';

const clinicSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Clinic name is required'],
      trim: true,
      maxlength: 120,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 6,
    },
    specialty: {
      type: String,
      required: true,
      trim: true,
      default: 'General Practice',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    operatingHours: {
      open: { type: String, default: '08:30' },
      close: { type: String, default: '19:30' },
      days: {
        type: [String],
        default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
    },
    avgConsultationMinutes: {
      type: Number,
      default: 12,
      min: 3,
      max: 120,
    },
    isAcceptingTokens: {
      type: Boolean,
      default: true,
    },
    queuePaused: {
      type: Boolean,
      default: false,
    },
    pauseReason: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    imageAccent: {
      type: String,
      default: 'teal',
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    lastTokenSequence: {
      type: Number,
      default: 0,
    },
    lastSequenceDate: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Clinic', clinicSchema);
