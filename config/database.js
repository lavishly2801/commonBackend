const mongoose = require('mongoose');

// Database configurations for different modules
const databaseConfigs = {
  drcaptab: {
    uri: process.env.DRCAPTAB_MONGODB_URI || 'mongodb+srv://username:password@cluster.mongodb.net/drcaptablife?retryWrites=true&w=majority',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },
  jindalhc: {
    uri: process.env.JINDALHC_MONGODB_URI || 'mongodb+srv://username:password@cluster.mongodb.net/jindalhc?retryWrites=true&w=majority',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },
  helperInfo: {
    uri: process.env.HELPERINFO_MONGODB_URI || 'mongodb+srv://username:password@cluster.mongodb.net/helperinfo?retryWrites=true&w=majority',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  }
};

// Store active connections
const connections = {};

// Function to connect to a specific database
const connectToDatabase = async (moduleName) => {
  try {
    if (connections[moduleName]) {
      return connections[moduleName];
    }

    const config = databaseConfigs[moduleName];
    if (!config) {
      throw new Error(`Database configuration not found for module: ${moduleName}`);
    }

    const connection = await mongoose.createConnection(config.uri, config.options);
    connections[moduleName] = connection;
    
    console.log(`Connected to ${moduleName} database`);
    return connection;
  } catch (error) {
    console.error(`${moduleName} database connection error:`, error);
    throw error;
  }
};

// Function to get connection for a module
const getConnection = (moduleName) => {
  if (!connections[moduleName]) {
    throw new Error(`No active connection found for module: ${moduleName}`);
  }
  return connections[moduleName];
};

// Function to close all connections
const closeAllConnections = async () => {
  const closePromises = Object.keys(connections).map(async (moduleName) => {
    try {
      await connections[moduleName].close();
      console.log(`Closed ${moduleName} database connection`);
    } catch (error) {
      console.error(`Error closing ${moduleName} connection:`, error);
    }
  });
  
  await Promise.all(closePromises);
  Object.keys(connections).forEach(key => delete connections[key]);
};

module.exports = {
  connectToDatabase,
  getConnection,
  closeAllConnections,
  databaseConfigs
};
