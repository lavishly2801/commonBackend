const express = require("express");
const mongoose = require("mongoose");
const { getConnection } = require("../config/database");

const router = express.Router();

// Get the database connection for drcaptab
const getDbConnection = () => {
  try {
    return getConnection("helperInfo");
  } catch (error) {
    throw new Error("Database connection not available for helperInfo module");
  }
};

// Model cache to prevent recompilation
const modelCache = new Map();

// Mongoose Models for helperInfo
const createModels = (connection) => {
  const connectionName = connection.name;

  // Return cached models if they exist
  if (modelCache.has(connectionName)) {
    return modelCache.get(connectionName);
  }

  // helperInfo Model
  const helperInfoSchema = new mongoose.Schema({
    helper_name: {
      type: String,
      required: false,
      trim: true,
    },
    category: {
      type: [String],
      default: [],
      required: false,
      enum: [
        "COOK",
        "MAID",
        "DRIVER",
        "ELDERLY CARE",
        "BABY CARE",
        "BROKER",
        "DOG CARE",
      ],
    },
    phone_number: {
      type: String,
      required: false,
    },
    locations: {
      type: [String],
      default: [],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  });

  const models = {
    HelperInfo: connection.model("HelperInfo", helperInfoSchema),
  };

  // Cache the models
  modelCache.set(connectionName, models);
  return models;
};

// Routes

// Health Check for drcaptab
router.get("/health", (req, res) => {
  res.json({
    message: "Helper Info API is running!",
    module: "helperInfo",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Content Routes (Products, Ad Images, Banners)
router.get("/data", async (req, res) => {
  try {
    // read from query: locations and category can be string or array
    const { locations, category } = req.query;
    const connection = getDbConnection();
    const { HelperInfo } = createModels(connection);
    // normalize to arrays of uppercase strings
    const toArrayUpper = (value) => {
      if (value === undefined) return [];
      if (Array.isArray(value))
        return value.map((v) => String(v).trim().toUpperCase()).filter(Boolean);
      if (typeof value === "string" && value.includes(","))
        return value
          .split(",")
          .map((v) => v.trim().toUpperCase())
          .filter(Boolean);
      return [String(value).trim().toUpperCase()].filter(Boolean);
    };

    const locationTerms = toArrayUpper(locations);
    const categoryTerms = toArrayUpper(category);

    const query = {};
    if (locationTerms.length > 0) {
      // match any of the selected locations (OR semantics)
      query.locations = { $in: locationTerms };
    }
    if (categoryTerms.length > 0) {
      // match any of the selected categories
      query.category = { $in: categoryTerms };
    }

    const results = await HelperInfo.find(query).sort({ createdAt: -1 });
    res.json(results || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/data", async (req, res) => {
  try {
    const { helper_name, category, phone_number, locations } = req.body;
    const connection = getDbConnection();
    const { HelperInfo } = createModels(connection);
    const normalizeArrayUpper = (value) => {
      if (value === undefined || value === null) return [];
      if (Array.isArray(value))
        return value.map((v) => String(v).trim().toUpperCase()).filter(Boolean);
      if (typeof value === "string" && value.includes(","))
        return value
          .split(",")
          .map((v) => v.trim().toUpperCase())
          .filter(Boolean);
      return [String(value).trim().toUpperCase()].filter(Boolean);
    };

    const helperDoc = new HelperInfo({
      helper_name: helper_name
        ? String(helper_name).trim().toUpperCase()
        : undefined,
      category: normalizeArrayUpper(category),
      phone_number,
      locations: normalizeArrayUpper(locations),
    });

    await helperDoc.save();
    res.status(201).json(helperDoc);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
