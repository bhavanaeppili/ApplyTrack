import bcrypt from 'bcryptjs';
import { dataService } from '../services/dataService.js';
import { signToken } from '../middleware/auth.js';
import { getIsDemoMode } from '../config/db.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone = '', age = null, gender = '', role = 'patient', clinicName } = req.body;

    const existing = await dataService.findUserByEmail(email, false);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Security: Allow 'patient' self-registration freely; if 'admin' registers, create a new clinic owned by them
    const assignedRole = role === 'admin' ? 'admin' : 'patient';
    let clinicId = null;

    const parsedAge = age === '' || age === null || age === undefined ? null : Number(age);

    const user = await dataService.createUser({
      name,
      email,
      password,
      phone,
      age: Number.isFinite(parsedAge) ? parsedAge : null,
      gender,
      role: assignedRole,
      clinicId: null,
    });

    if (assignedRole === 'admin') {
      const cleanName = (clinicName || `${name}'s Clinic`).trim();
      const baseCode = cleanName
        .replace(/[^A-Za-z]/g, '')
        .toUpperCase()
        .slice(0, 3)
        .padEnd(3, 'C');
      const code = `${baseCode}${Math.floor(1 + Math.random() * 9)}`;
      const clinic = await dataService.createClinic({
        name: cleanName,
        code,
        specialty: 'General Practice',
        description: 'Smart digital queue enabled clinic.',
        address: '100 Main Street',
        city: 'Seattle',
        phone: phone || '+1 (555) 000-0100',
        email: email.toLowerCase(),
        operatingHours: {
          open: '09:00',
          close: '18:00',
          days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        },
        avgConsultationMinutes: 15,
        isAcceptingTokens: true,
        queuePaused: false,
        adminId: user.id,
      });
      await dataService.createService({
        clinicId: clinic.id,
        name: 'General Consultation',
        type: 'service',
        specialty: 'General Practice',
        qualification: 'Primary Care Desk',
        roomNumber: 'Room 101',
        durationMinutes: 15,
        fee: 40,
        available: true,
      });
      clinicId = clinic.id;
      await dataService.updateUser(user.id, { clinicId });
      user.clinicId = clinicId;
    }

    const token = signToken(user);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const userWithPass = await dataService.findUserByEmail(email, true);

    if (!userWithPass) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, userWithPass.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const { password: _pwd, ...safeUser } = userWithPass;
    const token = signToken(safeUser);

    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: safeUser,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    user: req.user,
    demoMode: getIsDemoMode(),
  });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, age, gender } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (gender !== undefined) updates.gender = gender;
    if (age !== undefined) {
      const parsed = age === '' || age === null ? null : Number(age);
      updates.age = Number.isFinite(parsed) ? parsed : null;
    }

    const updated = await dataService.updateUser(req.user.id, updates);
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updated,
      demoMode: getIsDemoMode(),
    });
  } catch (err) {
    next(err);
  }
};
