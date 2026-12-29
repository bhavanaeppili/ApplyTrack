import mongoose from 'mongoose';

let isDemoMode = false;

export const getIsDemoMode = () => isDemoMode;

export const setDemoMode = (value) => {
  isDemoMode = Boolean(value);
};

export const connectDB = async () => {
  const mongoUri = (process.env.MONGODB_URI || '').trim();
  const forceDemo = String(process.env.DEMO_MODE || '').toLowerCase() === 'true';

  if (forceDemo || !mongoUri) {
    isDemoMode = true;
    console.log('------------------------------------------------------------');
    console.log('⚠️  QueueLess running in DEMO MODE (in-memory sample data).');
    console.log(
      forceDemo
        ? '   Reason: DEMO_MODE=true is set in environment.'
        : '   Reason: MONGODB_URI is not configured.'
    );
    console.log('   Demo bookings and edits are NOT persisted to a database.');
    console.log('   Set MONGODB_URI in server/.env for MongoDB persistence.');
    console.log('------------------------------------------------------------');
    return { demoMode: true };
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 6000,
    });
    isDemoMode = false;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return { demoMode: false, connection: conn };
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    console.log('⚠️  Falling back to DEMO MODE (in-memory sample data).');
    console.log('   Demo bookings and edits are NOT persisted to a database.');
    isDemoMode = true;
    return { demoMode: true, error: error.message };
  }
};
