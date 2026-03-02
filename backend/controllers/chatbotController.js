const Product = require('../models/Product');

// Helper function to extract quantity and unit from query
function extractQuantityAndUnit(query) {
  const units = {
    'kg': ['kg', 'kilogram', 'kilo'],
    'g': ['g', 'gram', 'grams'],
    'litre': ['litre', 'liter', 'l'],
    'ml': ['ml', 'milliliter'],
    'packet': ['packet', 'pack', 'pkt']
  };

  const quantityPattern = /(\d+)\s*(kg|g|litre|liter|l|ml|packet|pkt)/i;
  const match = query.match(quantityPattern);
  
  if (match) {
    return {
      quantity: match[1],
      unit: match[2].toLowerCase()
    };
  }
  return null;
}

// Helper function to extract product name
function extractProductName(query) {
  // Remove common phrases
  const phrasesToRemove = [
    'what is', 'how much', 'price of', 'cost of', 
    'tell me', 'i want', 'need', 'give me'
  ];
  
  let processedQuery = query.toLowerCase();
  phrasesToRemove.forEach(phrase => {
    processedQuery = processedQuery.replace(phrase, '');
  });
  
  // Remove quantity information
  processedQuery = processedQuery.replace(/\d+\s*(kg|g|litre|liter|l|ml|packet|pkt)/gi, '');
  
  // Clean up extra spaces
  return processedQuery.trim();
}

// Format price response
function formatPriceResponse(product, specifiedQuantity = null) {
  const productName = product.productName;
  
  if (specifiedQuantity) {
    const priceInfo = product.prices.find(
      p => p.quantity.toLowerCase().includes(specifiedQuantity.quantity) && 
           p.quantity.toLowerCase().includes(specifiedQuantity.unit)
    );
    
    if (priceInfo) {
      return `The price of ${productName} (${priceInfo.quantity}) is ₹${priceInfo.price}`;
    } else {
      return `Sorry, I couldn't find price for ${specifiedQuantity.quantity}${specifiedQuantity.unit} of ${productName}. Available options: ${product.prices.map(p => p.quantity).join(', ')}`;
    }
  } else {
    // Return all prices
    const priceList = product.prices.map(p => `₹${p.price} per ${p.quantity}`).join(', ');
    return `The price of ${productName} is ${priceList}`;
  }
}

// Main chatbot handler
exports.handleChatQuery = async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ 
        response: "Please ask me something about product prices!" 
      });
    }

    // Extract quantity if present
    const quantityInfo = extractQuantityAndUnit(message);
    
    // Extract product name
    let productQuery = extractProductName(message);
    
    // Get all products
    const products = await Product.find();
    
    // Find matching product
    const matchedProduct = products.find(product => 
      productQuery.toLowerCase().includes(product.productName.toLowerCase()) ||
      product.productName.toLowerCase().includes(productQuery.toLowerCase())
    );

    if (!matchedProduct) {
      return res.json({ 
        response: "Sorry, I couldn't find that product in our shop. Would you like to check other items?" 
      });
    }

    // Generate response
    const response = formatPriceResponse(matchedProduct, quantityInfo);
    
    res.json({ response });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ 
      response: "I'm having trouble right now. Please try again later." 
    });
  }
};