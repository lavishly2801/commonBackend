const express = require('express');
const mongoose = require('mongoose');
const { getConnection } = require('../config/database');

const router = express.Router();

// Get the database connection for drcaptab
const getDbConnection = () => {
  try {
    return getConnection('drcaptab');
  } catch (error) {
    throw new Error('Database connection not available for drcaptab module');
  }
};

// Model cache to prevent recompilation
const modelCache = new Map();

// Mongoose Models for drcaptab
const createModels = (connection) => {
  const connectionName = connection.name;
  
  // Return cached models if they exist
  if (modelCache.has(connectionName)) {
    return modelCache.get(connectionName);
  }

  // Product Model
  const productSchema = new mongoose.Schema({
    type: {
      type: String,
      required: true,
      enum: ['product', 'ad_images', 'banner']
    },
    product_name: {
      type: String,
      required: false,
      trim: true
    },
    image_type: [{
      type: String,
      required: false,
      enum: ['base64', 'url']
    }],
    images: {
      type: String,
      required: false
    },
    description: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      default: '',
      required: false
    },
    price: {
      type: Number,
      default: 'Contact us for price',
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

  // Services/Careers Model
  const serviceCareerSchema = new mongoose.Schema({
    type: {
      type: String,
      required: true,
      enum: ['services', 'careers']
    },
    headline: {
      type: String,
      required: true,
      trim: true
    },
    content: {
      type: String,
      required: true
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
    Product: connection.model('Product', productSchema),
    ServiceCareer: connection.model('ServiceCareer', serviceCareerSchema)
  };

  // Cache the models
  modelCache.set(connectionName, models);
  return models;
};

// Routes

// Health Check for drcaptab
router.get('/health', (req, res) => {
  res.json({ 
    message: 'Dr. Captab Life API is running!',
    module: 'drcaptab',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Content Routes (Products, Ad Images, Banners)
router.get('/content/:type', async (req, res) => {
  try {
    const { type } = req.params; // product, ad_images, banner
    const connection = getDbConnection();
    const { Product} = createModels(connection);
    let content = [];
    
    if (type === 'product' || type === 'ad_images' || type === 'banner') {
      content = await Product.find({ type }).sort({ createdAt: -1 });
    }
    
    res.json(content || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/content/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const connection = getDbConnection();
    const { Product } = createModels(connection);
    
    if (type === 'product') {
      const { product_name, image_type, images, category, description, price } = req.body;
      const product = new Product({ 
        type, 
        product_name, 
        image_type, 
        images, 
        category, 
        description, 
        price 
      });
      await product.save();
      res.status(201).json(product);
    } else if (type === 'ad_images') {
      const { title, image_type, images, description } = req.body;
      const adImage = new Product({ 
        type, 
        product_name: title, 
        image_type, 
        images, 
        description,
        price: 0
      });
      await adImage.save();
      res.status(201).json(adImage);
    } else if (type === 'banner') {
      const { title, images, description } = req.body;
      const banner = new Product({ 
        type, 
        product_name: title, 
        images, 
        description,
        price: 0
      });
      await banner.save();
      res.status(201).json(banner);
    } else {
      res.status(400).json({ error: 'Invalid content type' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/content/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = getDbConnection();
    const { Product } = createModels(connection);
    await Product.deleteOne({ _id: id });
    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Services/Careers Routes
router.get('/services-careers', async (req, res) => {
  try {
    const { type } = req.query;
    const connection = getDbConnection();
    const { ServiceCareer } = createModels(connection);
    let query = {};
    if (type && (type === 'services' || type === 'careers')) {
      query.type = type;
    }
    const servicesCareers = await ServiceCareer.find(query).sort({ createdAt: -1 });
    res.json(servicesCareers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/services-careers', async (req, res) => {
  try {
    /**
     * body should be like this:
     * {
     *  type: 'services' | 'careers',
     *  headline: String,
     *  content: String,
     * }
     */
    const { type, headline, content } = req.body;
    if (type !== 'services' && type !== 'careers') {
      return res.status(400).json({ error: 'Invalid type' });
    }
    const connection = getDbConnection();
    const { ServiceCareer } = createModels(connection);
    const serviceCareer = new ServiceCareer({ type, headline, content });
    await serviceCareer.save();
    res.status(201).json(serviceCareer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/services-careers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = getDbConnection();
    const { ServiceCareer } = createModels(connection);
    await ServiceCareer.deleteOne({ _id: id });
    res.json({ message: 'Service/Career deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
