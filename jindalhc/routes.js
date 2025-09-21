const express = require('express');
const mongoose = require('mongoose');
const { getConnection } = require('../config/database');

const router = express.Router();

// Get the database connection for jindalhc
const getDbConnection = () => {
  try {
    return getConnection('jindalhc');
  } catch (error) {
    throw new Error('Database connection not available for jindalhc module');
  }
};

// Model cache to prevent recompilation
const modelCache = new Map();

// Mongoose Models for jindalhc
const createModels = (connection) => {
  const connectionName = connection.name;
  
  // Return cached models if they exist
  if (modelCache.has(connectionName)) {
    return modelCache.get(connectionName);
  }

  // Patient Model
  const patientSchema = new mongoose.Schema({
    patientId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    age: {
      type: Number,
      required: true
    },
    gender: {
      type: String,
      required: true,
      enum: ['male', 'female', 'other']
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: false,
      trim: true
    },
    address: {
      type: String,
      required: false
    },
    medicalHistory: [{
      condition: String,
      diagnosis: String,
      treatment: String,
      date: Date
    }],
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  });

  // Appointment Model
  const appointmentSchema = new mongoose.Schema({
    appointmentId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    patientId: {
      type: String,
      required: true,
      ref: 'Patient'
    },
    doctorName: {
      type: String,
      required: true,
      trim: true
    },
    department: {
      type: String,
      required: true,
      trim: true
    },
    appointmentDate: {
      type: Date,
      required: true
    },
    appointmentTime: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
      default: 'scheduled'
    },
    notes: {
      type: String,
      required: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  });

  const models = {
    Patient: connection.model('Patient', patientSchema),
    Appointment: connection.model('Appointment', appointmentSchema)
  };

  // Cache the models
  modelCache.set(connectionName, models);
  return models;
};

// Routes

// Health Check for jindalhc
router.get('/health', (req, res) => {
  res.json({ 
    message: 'Jindal Healthcare API is running!',
    module: 'jindalhc',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Patient Routes
router.get('/patients', async (req, res) => {
  try {
    const connection = getDbConnection();
    const { Patient } = createModels(connection);
    const patients = await Patient.find().sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = getDbConnection();
    const { Patient } = createModels(connection);
    const patient = await Patient.findById(id);
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/patients', async (req, res) => {
  try {
    const connection = getDbConnection();
    const { Patient } = createModels(connection);
    const patient = new Patient(req.body);
    await patient.save();
    res.status(201).json(patient);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = getDbConnection();
    const { Patient } = createModels(connection);
    const patient = await Patient.findByIdAndUpdate(id, req.body, { new: true });
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    res.json(patient);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/patients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = getDbConnection();
    const { Patient } = createModels(connection);
    await Patient.findByIdAndDelete(id);
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Appointment Routes
router.get('/appointments', async (req, res) => {
  try {
    const connection = getDbConnection();
    const { Appointment } = createModels(connection);
    const appointments = await Appointment.find().sort({ appointmentDate: 1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = getDbConnection();
    const { Appointment } = createModels(connection);
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    res.json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/appointments', async (req, res) => {
  try {
    const connection = getDbConnection();
    const { Appointment } = createModels(connection);
    const appointment = new Appointment(req.body);
    await appointment.save();
    res.status(201).json(appointment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = getDbConnection();
    const { Appointment } = createModels(connection);
    const appointment = await Appointment.findByIdAndUpdate(id, req.body, { new: true });
    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }
    res.json(appointment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/appointments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = getDbConnection();
    const { Appointment } = createModels(connection);
    await Appointment.findByIdAndDelete(id);
    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
