const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const bodyParser = require('body-parser');

// Import database configuration
const { connectToDatabase, closeAllConnections } = require('./config/database');

// Import route modules
const drcaptabRoutes = require('./drcaptab/routes');
const jindalhcRoutes = require('./jindalhc/routes');
const helperInfoRoutes = require('./helperInfo/routes');

const app = express();
const PORT = process.env.PORT || 51000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize database connections
const initializeDatabases = async () => {
  try {
    console.log('Initializing database connections...');
    
    // Connect to drcaptab database
    await connectToDatabase('drcaptab');
    
    // Connect to jindalhc database
    await connectToDatabase('jindalhc');

    await connectToDatabase('helperInfo');
    
    console.log('All database connections established successfully');
  } catch (error) {
    console.error('Failed to initialize databases:', error);
    process.exit(1);
  }
};

// Routes
// Main health check
app.get('/', (req, res) => {
  res.json({ 
    message: 'Multi-Module API Server is running!',
    version: '1.0.0',
    modules: ['drcaptab', 'jindalhc'],
    timestamp: new Date().toISOString(),
    endpoints: {
      drcaptab: '/api/drcaptab',
      jindalhc: '/api/jindalhc'
    }
  });
});

// Module-specific routes
app.use('/api/drcaptab', drcaptabRoutes);
app.use('/api/jindalhc', jindalhcRoutes);
app.use('/api/helperInfo', helperInfoRoutes);
// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message,
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    availableRoutes: {
      main: '/',
      drcaptab: '/api/drcaptab',
      jindalhc: '/api/jindalhc',
      helperInfo: '/api/helperInfo'
    },
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nReceived SIGINT. Gracefully shutting down...');
  await closeAllConnections();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nReceived SIGTERM. Gracefully shutting down...');
  await closeAllConnections();
  process.exit(0);
});

// Start server
const startServer = async () => {
  try {
    // Initialize databases first
    await initializeDatabases();
    
    // Start the server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📊 API Documentation: http://localhost:${PORT}`);
      console.log(`🏥 Dr. Captab Life API: http://localhost:${PORT}/api/drcaptab`);
      console.log(`🏥 Jindal Healthcare API: http://localhost:${PORT}/api/jindalhc`);
      console.log(`🏥 Helper Info API: http://localhost:${PORT}/api/helperInfo`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the application
startServer();

module.exports = app;