const mongoose = require('mongoose');
const Product = require('../models/Product');
const sampleProducts = require('./sampleProducts');
require('dotenv').config();

const loadSampleData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Insert sample products
    await Product.insertMany(sampleProducts);
    console.log('Sample products loaded successfully!');
    console.log(`Added ${sampleProducts.length} products`);

    process.exit(0);
  } catch (error) {
    console.error('Error loading sample data:', error);
    process.exit(1);
  }
};

loadSampleData();